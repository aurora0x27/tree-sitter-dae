/**
 * @file Parser for dae -- a high-performance transparent proxy solution.
 * @author aurora0x27 <qingfengzl0831@163.com>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

module.exports = grammar({
  name: "dae",

  // ignore space and comment
  extras: ($) => [$.comment, /\s/],

  word: ($) => $.identifier,

  rules: {
    // --------------------------------------------------------------------------
    // 1. Top structure
    // --------------------------------------------------------------------------
    source_file: ($) => repeat($._declaration),

    _declaration: ($) => choice($.block_definition),

    // --------------------------------------------------------------------------
    // 2. Block def
    // --------------------------------------------------------------------------
    block_definition: ($) =>
      seq(field("name", $.identifier), "{", repeat($._block_item), "}"),

    _block_item: ($) =>
      choice(
        $.block_definition,
        $.filter_rule,
        $.parameter_assignment,
        $.routing_rule,
        $.unnamed_link,
      ),

    // --------------------------------------------------------------------------
    // 3. Key-Value Pair
    // --------------------------------------------------------------------------
    parameter_assignment: ($) =>
      seq(field("key", $.identifier), ":", field("value", $._value)),

    unnamed_link: ($) => $._value,

    // --------------------------------------------------------------------------
    // 4. Routing rules && filter
    // --------------------------------------------------------------------------

    // Handle filter statements in group block.
    filter_rule: ($) =>
      seq(
        "filter",
        ":",
        field("condition", $._match_condition),
        optional($.routing_rule_annotation),
      ),

    routing_rule: ($) =>
      seq(
        $._match_condition,
        $._arrow_operator,
        field("target", $._value_no_comma),
        optional($.routing_rule_annotation),
      ),

    // (Annotation) e.g. [add_latency: -500ms]
    routing_rule_annotation: ($) => seq("[", repeat($._annotation_item), "]"),

    // pair in annotation
    _annotation_item: ($) => choice($.parameter_assignment, $.identifier),

    _match_condition: ($) =>
      choice($.function_call, $.logical_expression, $.identifier),

    logical_expression: ($) =>
      prec.left(
        2,
        choice(
          seq("!", $._match_condition),
          seq($._match_condition, "&&", $._match_condition),
        ),
      ),

    function_call: ($) =>
      seq(field("name", $.identifier), "(", optional($.argument_list), ")"),

    argument_list: ($) => sep1($._function_argument, ","),

    _function_argument: ($) =>
      choice(
        $.string,
        $.number,
        $.time_duration,
        $.identifier,
        $.namespaced_identifier,
        $.cidr_identifier,
        $.parameter_assignment,
      ),

    _arrow_operator: ($) => "->",

    // --------------------------------------------------------------------------
    // 5. Basic types
    // --------------------------------------------------------------------------

    _value: ($) =>
      choice(
        $.string,
        $.number,
        $.time_duration,
        $.identifier,
        $.namespaced_identifier,
        $.cidr_identifier,
      ),

    _value_no_comma: ($) =>
      choice(
        $.string,
        $.number,
        $.time_duration,
        $.identifier,
        $.namespaced_identifier,
        $.cidr_identifier,
      ),

    identifier: ($) => /[a-zA-Z_][a-zA-Z0-9_\.\-\@\+\*]*/,

    // Namespaced Identifier: 用于 geosite:cn, geoip:private 等结构（包含冒号）
    namespaced_identifier: ($) =>
      /[a-zA-Z_][a-zA-Z0-9_\.\-\@\+\*]*(:[a-zA-Z0-9_\.\-\@\+\*]+)+/,

    cidr_identifier: ($) => /[0-9a-fA-F\.\:]+\/[0-9]+/,

    string: ($) => choice(/'[^'\n]*'/, /"[^"\n]*"/),

    number: ($) => /-?[0-9]+(\.[0-9]+)?/,

    time_duration: ($) => seq($.number, choice("ms", "s", "m", "h", "d")),

    // --------------------------------------------------------------------------
    // 6. Comment
    // --------------------------------------------------------------------------
    comment: ($) => token(/#.*/),
  },
});

function sep1(rule, separator) {
  return seq(rule, repeat(seq(separator, rule)));
}
