#!/bin/sh
# Minimal POSIX jshn.sh implementation for host-side unit tests (uses node if available).
_J_FILE="${WM_JSHN_STATE:-/tmp/wm-jshn-$$.json}"
_J_LOAD_FILE="${WM_JSHN_LOAD:-/tmp/wm-jshn-load-$$.json}"
_J_STACK=''
_J_FIRST=''

_j_esc() {
    printf '%s' "$1" | awk '
    BEGIN { ORS="" }
    {
        s = $0
        gsub(/\\/, "\\\\", s)
        gsub(/"/, "\\\"", s)
        gsub(/\t/, "\\t", s)
        gsub(/\r/, "\\r", s)
        if (NR > 1) printf "\\n"
        printf "%s", s
    }'
}

_j_sep() {
    top_first=${_J_FIRST%%:*}
    if [ "$top_first" = '0' ]; then
        printf ',' >> "$_J_FILE"
    else
        _J_FIRST="0:${_J_FIRST#*:}"
    fi
}

_j_prefix() {
    top_kind=${_J_STACK%%:*}
    if [ "$top_kind" = 'obj' ]; then
        printf '"%s":' "$(_j_esc "$1")" >> "$_J_FILE"
    fi
}

json_init() {
    printf '{' > "$_J_FILE"
    _J_STACK='obj:'
    _J_FIRST='1:'
}

json_add_string() {
    _j_sep
    _j_prefix "$1"
    printf '"%s"' "$(_j_esc "$2")" >> "$_J_FILE"
}

json_add_int() {
    _j_sep
    _j_prefix "$1"
    printf '%d' "$2" >> "$_J_FILE"
}

json_add_double() {
    _j_sep
    _j_prefix "$1"
    printf '%s' "$2" >> "$_J_FILE"
}

json_add_boolean() {
    _j_sep
    _j_prefix "$1"
    if [ "$2" = '1' ] || [ "$2" = 'true' ]; then
        printf 'true' >> "$_J_FILE"
    else
        printf 'false' >> "$_J_FILE"
    fi
}

json_add_null() {
    _j_sep
    _j_prefix "$1"
    printf 'null' >> "$_J_FILE"
}

json_add_array() {
    _j_sep
    _j_prefix "$1"
    printf '[' >> "$_J_FILE"
    _J_STACK="arr:${_J_STACK}"
    _J_FIRST="1:${_J_FIRST}"
}

json_close_array() {
    printf ']' >> "$_J_FILE"
    _J_STACK=${_J_STACK#*:}
    _J_FIRST=${_J_FIRST#*:}
}

json_add_object() {
    _j_sep
    _j_prefix "$1"
    printf '{' >> "$_J_FILE"
    _J_STACK="obj:${_J_STACK}"
    _J_FIRST="1:${_J_FIRST}"
}

json_close_object() {
    printf '}' >> "$_J_FILE"
    _J_STACK=${_J_STACK#*:}
    _J_FIRST=${_J_FIRST#*:}
}

json_dump() {
    printf '}\n' >> "$_J_FILE"
    cat "$_J_FILE"
    rm -f "$_J_FILE"
}

_J_CUR_PATH=''

json_load() {
    printf '%s' "$1" > "$_J_LOAD_FILE"
    _J_CUR_PATH=''
}

json_select() {
    if [ "$1" = '..' ]; then
        _J_CUR_PATH=''
        return 0
    fi
    if node -e '
        const fs = require("fs");
        const obj = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
        const k = process.argv[2];
        process.exit(obj && Object.prototype.hasOwnProperty.call(obj, k) && typeof obj[k] === "object" && obj[k] !== null ? 0 : 1);
    ' "$_J_LOAD_FILE" "$1" 2>/dev/null; then
        _J_CUR_PATH=$1
        return 0
    fi
    return 1
}

json_get_var() {
    _var_name=$1
    _key=$2
    _val=$(node -e '
        const fs = require("fs");
        const obj = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
        const p = process.argv[2];
        const k = process.argv[3];
        const cur = p ? obj[p] : obj;
        let v;
        if (Array.isArray(cur)) v = cur[Number(k) - 1];
        else if (cur && typeof cur === "object") v = cur[k];
        if (v === undefined || v === null) process.exit(1);
        process.stdout.write(String(v));
    ' "$_J_LOAD_FILE" "$_J_CUR_PATH" "$_key" 2>/dev/null) || return 1
    eval "$_var_name=\$_val"
}
