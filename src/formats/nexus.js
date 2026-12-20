import * as _ from "underscore";
import {default as newickParser} from "./newick";

export function parseAnnotations (buf) {

  let str = buf;
  let index = str.search(/BEGIN\s+DATA\s*;/i);

  if(index < 0) {
    return { 'dimensions' : {}, 'format' : { symbols : [] }, 'matrix' : {} };
  }

  let data = str.slice(index);

  index = data.toUpperCase().indexOf('END;');
  let data_str = index < 0 ? data : data.slice(0, index);

  // split on semicolon
  data = _.map(data_str.split(';'), d => { return d.trim() } );

  // turn "KEY=value KEY=value" into an object with lower case keys
  const toObject = line => {
    return _.object(_.map(_.compact(_.rest(line.split(/\s+/))), d => {
      let pair = d.split('=');
      return [pair[0].toLowerCase(), pair[1]];
    }));
  };

  // get dimensions
  let dimensions = _.filter(data, d => {return d.toUpperCase().startsWith('DIMENSION')});
  dimensions = dimensions.length ? toObject(dimensions[0]) : {};

  // get formats
  let format = _.filter(data, d => {return d.toUpperCase().startsWith('FORMAT')});
  format = format.length ? toObject(format[0]) : {};
  format.symbols = _.reject((format.symbols || '').split(""), d => d=='"');

  // get character matrix
  let matrix = _.filter(data, d => {return d.toUpperCase().startsWith('MATRIX')});
  matrix = matrix.length ? matrix[0].split('\n') : [];
  matrix = _.object(_.filter(_.map(_.rest(matrix), d=> { return _.compact(d.split(/\s+/)) }), d => d.length > 1));

  // create all possible states for matrix
  matrix = _.mapObject(matrix, (v,k) => {

    if(v == '?') {
      return format.symbols
    }
    else {
      return Array(v)
    }

  });

  return { 'dimensions' : dimensions, 'format' : format, 'matrix' : matrix }

}

/**
 *  Loads annotations from a nexus-formatted buffer and annotates existing tree
 *  nodes appropriately.
 *
 * @param {Object} tree - Instatiated phylotree
 * @param {String} NEXUS string
 * @returns {Object} Annotations
 */
export function loadAnnotations(tree, label, annotations) {

  // if filename, then load from filesystem
  _.each(tree.getTips(), d => { d.data[label] = annotations.matrix[d.data.name] });

  // decorate nodes with annotations

}

// Removes surrounding single or double quotes from a NEXUS token
function unquote(token) {
  // a single-quoted label escapes a quote by doubling it; strip one layer only
  if (/^'.*'$/.test(token)) {
    return token.slice(1, -1).replace(/''/g, "'");
  }
  return token.replace(/^"(.*)"$/, '$1');
}

// Split on `sep` wherever it is not inside a 'quoted label' ('' escapes a
// quote) or a [comment].
function splitOutside(str, sep) {
  let parts = [], current = '', quoted = false, comment = 0;
  for (let i = 0; i < str.length; i++) {
    let c = str[i];
    if (quoted) {
      if (c === "'") {
        if (str[i + 1] === "'") { current += c; i++; }
        else { quoted = false; }
      }
    } else if (comment) {
      if (c === ']') comment--;
      else if (c === '[') comment++;
    } else if (c === "'") {
      quoted = true;
    } else if (c === '[') {
      comment = 1;
    } else if (c === sep) {
      parts.push(current);
      current = '';
      continue;
    }
    current += c;
  }
  parts.push(current);
  return parts;
}

// Remove [comments] (nested ones included) outside 'quoted labels'.
function stripComments(str) {
  let out = '', quoted = false, comment = 0;
  for (let i = 0; i < str.length; i++) {
    let c = str[i];
    if (comment) {
      if (c === ']') comment--;
      else if (c === '[') comment++;
      continue;
    }
    if (quoted) {
      if (c === "'") {
        if (str[i + 1] === "'") { out += "''"; i++; continue; }
        quoted = false;
      }
    } else if (c === "'") {
      quoted = true;
    } else if (c === '[') {
      comment = 1;
      continue;
    }
    out += c;
  }
  return out;
}

export default function loadTree(buf, options) {

  // if filename, then load from filesystem
  // Parse first tree from NEXUS file and send to newickParser

  let str = buf;

  // Get TREE block
  let index = str.search(/BEGIN\s+TREES\s*;/i);

  if(index < 0) {
    return { json: null, error: 'no TREES block' };
  }

  // Statements are separated by semicolons outside quotes and [comments];
  // the block ends at the END statement
  let statements = [];
  for (let statement of splitOutside(str.slice(index), ';')) {
    // a statement may be preceded by [comments]
    statement = statement.replace(/^(\s*\[[^\]]*\])+/, '').trim();
    if (/^END(BLOCK)?$/i.test(statement)) {
      break;
    }
    statements.push(statement);
  }

  let tree = _.find(statements, d => { return /^TREE\s/i.test(d) });

  if(!tree) {
    return { json: null, error: 'no tree in TREES block' };
  }

  // Map translate tokens to names
  let translate = {};
  let translate_statement = _.find(statements, d => { return /^TRANSLATE\s/i.test(d) });

  if(translate_statement) {
    _.each(splitOutside(translate_statement.replace(/^TRANSLATE\s+/i, ''), ','), d => {
      let tokens = d.trim().split(/\s+/);
      if(tokens.length > 1) {
        translate[tokens[0]] = unquote(tokens.slice(1).join(' '));
      }
    });
  }

  // NEXUS comments are [...]: unless the caller asked for [ ] annotations,
  // drop them, so that commas inside BEAST or MrBayes comments
  // ([&height_95%_HPD={0.5,1.5}]) are not read as new nodes
  let parser_options = options || {};
  let newick = tree;
  if (parser_options.left_delimiter !== "[") {
    newick = stripComments(newick);
  }

  // Identify start of newick string
  let result = newickParser(newick + ';', parser_options);

  if(result.json && !_.isEmpty(translate)) {
    let translateTips = node => {
      if(node.children && node.children.length) {
        _.each(node.children, translateTips);
      }
      else if(_.has(translate, node.name)) {
        node.name = translate[node.name];
      }
    };
    translateTips(result.json);
  }

  return result;

}
