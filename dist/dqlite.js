/******/ var __webpack_modules__ = ({

/***/ 121
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   O: () => (/* binding */ dotNotationToObject)
/* harmony export */ });
const numericIndex = /^\d+$/;
const groupSelector = /^\w$/;
const bracketSegments = /* @__PURE__ */ new Map();
const bracketSegmentLimit = 128;
function parseBracketSegment(segment) {
  const cached = bracketSegments.get(segment);
  if (cached) return cached;
  const bracket = segment.indexOf("[");
  if (bracket < 0) return;
  const selector = segment.slice(bracket + 1, -1);
  const indexed = selector !== "" && numericIndex.test(selector);
  if (selector && !indexed && !groupSelector.test(selector)) return;
  const key = segment.slice(0, bracket);
  if (key === "__proto__") throw new TypeError("Invalid object path");
  const parsed = { key, selector, indexed };
  if (bracketSegments.size === bracketSegmentLimit)
    bracketSegments.delete(bracketSegments.keys().next().value);
  bracketSegments.set(segment, parsed);
  return parsed;
}
function ownValue(object, key) {
  return Object.hasOwn(object, key) ? object[key] : void 0;
}
function writeLeaf(object, key, value) {
  if (key === "__proto__") throw new TypeError("Invalid object path");
  if (value === void 0) delete object[key];
  else object[key] = value;
}
function dotNotationToObject(data = {}, obj = {}) {
  try {
    obj ??= {};
    let groups;
    for (const path of Object.keys(data ?? {})) {
      const value = data[path];
      if (!path.includes(".") && !path.endsWith("]")) {
        writeLeaf(obj, path, value);
        continue;
      }
      const segments = path.split(".");
      const last = segments.length - 1;
      let parent = obj;
      for (let i = 0; i <= last; i++) {
        const segment = segments[i];
        if (!segment.endsWith("]")) {
          if (i === last) {
            writeLeaf(parent, segment, value);
          } else {
            if (segment === "__proto__") throw new TypeError("Invalid object path");
            parent = ownValue(parent, segment) || (parent[segment] = {});
          }
          continue;
        }
        const parsed = parseBracketSegment(segment);
        if (!parsed) continue;
        const { key, selector, indexed } = parsed;
        let array = ownValue(parent, key);
        if (!Array.isArray(array)) array = parent[key] = [];
        if (!selector) {
          if (i === last) {
            if (Array.isArray(value)) array.push(...value);
            else array.push(value);
          }
        } else if (indexed) {
          if (i === last) {
            if (value === void 0) array.splice(selector, 1);
            else array[selector] = value;
          } else {
            parent = ownValue(array, selector) || (array[selector] = {});
          }
        } else {
          groups ??= /* @__PURE__ */ new Map();
          const group = segments.slice(0, i + 1).join(".");
          let index = groups.get(group);
          if (index === void 0) {
            index = array.length;
            groups.set(group, index);
            array[index] = {};
          }
          if (i === last) array[index] = value;
          else parent = array[index];
        }
      }
    }
    return obj;
  } catch (error) {
    console.log("Error converting dot notation to object", error);
    return false;
  }
}


/***/ },

/***/ 594
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Nw: () => (/* binding */ searchData)
/* harmony export */ });
/* unused harmony exports isEqualArray, isEqualObject, queryData, compileQuery, sortData */
function isEqualArray(arr1, arr2) {
  if (arr1 === arr2) return true;
  if (!Array.isArray(arr1) || !Array.isArray(arr2) || arr1.length !== arr2.length) return false;
  for (let i = 0; i < arr1.length; i++) {
    if (!isEqualValue(arr1[i], arr2[i])) return false;
  }
  return true;
}
function isEqualObject(obj1, obj2) {
  if (Object.is(obj1, obj2)) return true;
  if (!obj1 || !obj2 || typeof obj1 !== "object" || typeof obj2 !== "object") return false;
  if (obj1 instanceof Date || obj2 instanceof Date) {
    return obj1 instanceof Date && obj2 instanceof Date && obj1.getTime() === obj2.getTime();
  }
  if (Array.isArray(obj1) || Array.isArray(obj2)) {
    return isEqualArray(obj1, obj2);
  }
  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);
  if (keys1.length !== keys2.length) return false;
  for (let i = 0; i < keys1.length; i++) {
    const key = keys1[i];
    if (!Object.hasOwn(obj2, key) || !isEqualValue(obj1[key], obj2[key])) return false;
  }
  return true;
}
function isEqualValue(value1, value2) {
  if (Object.is(value1, value2)) return true;
  if (value1 === null || value2 === null || typeof value1 !== "object" || typeof value2 !== "object") return false;
  return Array.isArray(value1) && Array.isArray(value2) ? isEqualArray(value1, value2) : isEqualObject(value1, value2);
}
function queryValue(data, path) {
  if (!path.includes(".") && !path.includes("[")) {
    return data !== null && typeof data === "object" && Object.hasOwn(data, path) ? data[path] : void 0;
  }
  return readQueryPath(data, queryPathKeys(path));
}
function queryPathKeys(path) {
  return (path.includes("[") ? path.replace(/\[(\d+)\]/g, ".$1") : path).split(".");
}
function readQueryPath(data, keys) {
  for (const key of keys) {
    if (!key) continue;
    if (data === null || typeof data !== "object" || !Object.hasOwn(data, key) || Array.isArray(data) && !/^\d+$/.test(key)) return void 0;
    data = data[key];
  }
  return data;
}
function queryValueType(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  if (value instanceof Date) return "date";
  return typeof value;
}
const queryTypeAliases = (/* unused pure expression or super */ null && ({ bool: "boolean", int: "number", long: "number", double: "number", decimal: "number" }));
function matchQueryFieldValue(value, condition, document) {
  if (condition === null || typeof condition !== "object" || condition instanceof Date || condition instanceof RegExp)
    return isEqualValue(value, condition);
  if (Array.isArray(condition)) return Array.isArray(value) && isEqualArray(value, condition);
  const exists = value !== void 0;
  const keys = Object.keys(condition);
  if (!keys.length) return exists && value !== null && typeof value === "object";
  for (const operator of keys) {
    const expected = condition[operator];
    if (operator === "$options") continue;
    if (!operator.startsWith("$")) {
      if (value === null || typeof value !== "object" || !matchQueryFieldValue(queryValue(value, operator), expected, value)) return false;
      continue;
    }
    if (!matchQueryOperator(value, operator, expected, operator === "$regex" ? condition.$options : void 0, document)) return false;
  }
  return true;
}
function createQueryRegex(expected, options) {
  return expected instanceof RegExp ? new RegExp(expected.source, expected.flags) : new RegExp(expected, options || "");
}
function matchesRegex(value, expression) {
  const matches = (item) => {
    if (typeof item !== "string") return false;
    expression.lastIndex = 0;
    return expression.test(item);
  };
  return Array.isArray(value) ? value.some(matches) : matches(value);
}
function matchQueryOperator(value, operator, expected, options, document) {
  switch (operator) {
    case "$eq":
      return isEqualValue(value, expected);
    case "$ne":
      return !isEqualValue(value, expected);
    case "$not":
      return !matchQueryFieldValue(value, expected, document);
    case "$lt":
      return value < expected;
    case "$lte":
      return value <= expected;
    case "$gt":
      return value > expected;
    case "$gte":
      return value >= expected;
    case "$in":
    case "$nin": {
      const choices = Array.isArray(expected) ? expected : [expected];
      const matched = Array.isArray(value) ? value.some((item) => choices.includes(item)) : choices.includes(value);
      return operator === "$in" ? matched : !matched;
    }
    case "$includes":
      return (Array.isArray(value) || typeof value === "string") && value.includes(expected);
    case "$all":
      return Array.isArray(value) && Array.isArray(expected) && expected.every((item) => value.some((entry) => isEqualValue(entry, item)));
    case "$elemMatch":
      return Array.isArray(value) && value.some((item) => {
        if (expected && typeof expected === "object" && ["$and", "$or", "$nor"].some((op) => Object.hasOwn(expected, op)))
          return queryData(item, expected);
        return matchQueryFieldValue(item, expected, item);
      });
    case "$size":
      return Array.isArray(value) && value.length === expected;
    case "$exists":
      return Boolean(expected) === (value !== void 0);
    case "$regex":
      return matchesRegex(value, createQueryRegex(expected, options));
    case "$type": {
      const actual = queryValueType(value);
      const expectedTypes = Array.isArray(expected) ? expected : [expected];
      return value !== void 0 && expectedTypes.some((type) => (queryTypeAliases[type] || type) === actual);
    }
    case "$mod":
      return value !== void 0 && Array.isArray(expected) && expected.length === 2 && expected[0] !== 0 && (Array.isArray(value) ? value.some((item) => typeof item === "number" && item % expected[0] === expected[1]) : typeof value === "number" && value % expected[0] === expected[1]);
    case "$where":
      return typeof expected === "function" && Boolean(expected.call(document));
    default:
      return false;
  }
}
function queryData(data, query) {
  if (query === void 0 || query === null) return true;
  if (Array.isArray(query)) return query.every((condition) => queryData(data, condition));
  if (typeof query !== "object") return false;
  for (const key of Object.keys(query)) {
    const condition = query[key];
    if (key === "$and") {
      if (!Array.isArray(condition) || !condition.every((part) => queryData(data, part))) return false;
    } else if (key === "$or") {
      if (!Array.isArray(condition) || !condition.some((part) => queryData(data, part))) return false;
    } else if (key === "$nor") {
      if (!Array.isArray(condition) || condition.some((part) => queryData(data, part))) return false;
    } else if (key === "$where") {
      if (typeof condition !== "function" || !condition.call(data)) return false;
    } else if (key.startsWith("$")) {
      return false;
    } else {
      if (!matchQueryFieldValue(queryValue(data, key), condition, data)) return false;
    }
  }
  return true;
}
function prepareQueryPath(key) {
  if (!key.includes(".") && !key.includes("[")) {
    return (data) => data !== null && typeof data === "object" && Object.hasOwn(data, key) ? data[key] : void 0;
  }
  const keys = queryPathKeys(key);
  return (data) => readQueryPath(data, keys);
}
function allConditions(conditions) {
  if (conditions.length === 1) return conditions[0];
  return (value, document) => {
    for (const matches of conditions) {
      if (!matches(value, document)) return false;
    }
    return true;
  };
}
function compileField(condition) {
  if (condition === null || typeof condition !== "object" || condition instanceof Date || condition instanceof RegExp)
    return (value) => isEqualValue(value, condition);
  if (Array.isArray(condition)) return (value) => Array.isArray(value) && isEqualArray(value, condition);
  const keys = Object.keys(condition);
  if (!keys.length) return (value) => value !== null && typeof value === "object";
  const conditions = [];
  for (const operator of keys) {
    const expected = condition[operator];
    if (operator === "$options") continue;
    if (operator === "$regex") {
      const options = condition.$options;
      let expression;
      conditions.push((value) => matchesRegex(value, expression ??= createQueryRegex(expected, options)));
    } else if (!operator.startsWith("$")) {
      const read = prepareQueryPath(operator);
      const matches = compileField(expected);
      conditions.push((value) => value !== null && typeof value === "object" && matches(read(value), value));
    } else {
      conditions.push((value, document) => matchQueryOperator(value, operator, expected, void 0, document));
    }
  }
  return allConditions(conditions);
}
function compileQuery(query) {
  if (query == null) return () => true;
  if (Array.isArray(query)) return allConditions(query.map(compileQuery).filter(Boolean));
  if (typeof query !== "object") return () => false;
  const conditions = [];
  for (const key of Object.keys(query)) {
    const condition = query[key];
    if (key === "$and" || key === "$or" || key === "$nor") {
      if (!Array.isArray(condition)) {
        conditions.push(() => false);
        continue;
      }
      const predicates = condition.map(compileQuery);
      if (key === "$and") conditions.push(allConditions(predicates.filter(Boolean)));
      if (key === "$or") conditions.push((data) => predicates.some((matches) => matches(data)));
      if (key === "$nor") conditions.push((data) => !predicates.some((matches) => matches(data)));
    } else if (key === "$where") {
      conditions.push((data) => typeof condition === "function" && Boolean(condition.call(data)));
    } else if (key.startsWith("$")) {
      conditions.push(() => false);
    } else {
      const read = prepareQueryPath(key);
      const matches = compileField(condition);
      conditions.push((data) => matches(read(data), data));
    }
  }
  return allConditions(conditions);
}
function searchTerm(value, caseSensitive) {
  const text = String(value ?? "");
  return caseSensitive ? text : text.toLowerCase();
}
function searchableText(value, caseSensitive) {
  let text;
  if (value == null) text = "";
  else if (typeof value === "object") text = JSON.stringify(value) || "";
  else text = typeof value === "string" ? value : value.toString();
  return caseSensitive ? text : text.toLowerCase();
}
function searchClause(data, clause) {
  const { value, caseSensitive: sensitivity, operator } = clause;
  const caseSensitive = sensitivity === true || sensitivity === "true";
  const and = operator == "and";
  if (!Array.isArray(value) || value.length === 1 && Object.hasOwn(value, 0)) {
    const term = searchTerm(Array.isArray(value) ? value[0] : value, caseSensitive);
    for (const key in data) {
      const text = searchableText(data[key], caseSensitive);
      if (and) return term === "" && operator === "and" ? text === "" : text.includes(term);
      if (text.includes(term)) return true;
    }
    return operator === "or" && term.length ? false : void 0;
  }
  const terms = value.map((term) => searchTerm(term, caseSensitive));
  for (const key in data) {
    const text = searchableText(data[key], caseSensitive);
    for (const term of terms) {
      if (and) return term === "" && operator === "and" ? text === "" : text.includes(term);
      if (text.includes(term)) return true;
    }
  }
  return operator === "or" && terms.some((term) => term.length > 0) ? false : void 0;
}
function searchData(data, search) {
  if (!search) return true;
  if (!Array.isArray(search)) return searchClause(data, search) ?? true;
  for (const clause of search) {
    const result = searchClause(data, clause);
    if (result !== void 0) return result;
  }
  return true;
}
function getMongoTypeOrder(value) {
  if (value?._bsontype === "MinKey") return 0;
  if (value == null) return 1;
  if (typeof value === "number" || typeof value === "bigint") return 2;
  if (typeof value === "string" || typeof value === "symbol") return 3;
  if (Array.isArray(value)) {
    return value.length ? 5 : 0.5;
  }
  if (value instanceof Uint8Array || value instanceof ArrayBuffer) return 6;
  if (value?._bsontype === "ObjectId" || value?.constructor?.name === "ObjectId") return 7;
  if (typeof value === "boolean") return 8;
  if (value instanceof Date) return 9;
  if (value?._bsontype === "Timestamp") return 10;
  if (value instanceof RegExp) return 11;
  if (typeof value === "function") return 12;
  if (value?._bsontype === "MaxKey") return 14;
  if (typeof value === "object") return 4;
  return 13;
}
function compareStrings(a, b) {
  const aString = String(a);
  const bString = String(b);
  if (aString === bString) return 0;
  return aString < bString ? -1 : 1;
}
function compareMongoObjects(a, b) {
  const aEntries = Object.entries(a);
  const bEntries = Object.entries(b);
  const length = Math.min(
    aEntries.length,
    bEntries.length
  );
  for (let i = 0; i < length; i++) {
    const [aKey, aValue] = aEntries[i];
    const [bKey, bValue] = bEntries[i];
    const typeComparison = getMongoTypeOrder(aValue) - getMongoTypeOrder(bValue);
    if (typeComparison) {
      return Math.sign(typeComparison);
    }
    const keyComparison = compareStrings(aKey, bKey);
    if (keyComparison) return keyComparison;
    const valueComparison = compareMongoValues(
      aValue,
      bValue
    );
    if (valueComparison) return valueComparison;
  }
  return Math.sign(aEntries.length - bEntries.length);
}
function getArraySortValue(value, direction, cache) {
  if (!value.length) return value;
  if (cache?.has(value)) return cache.get(value);
  const sorted = [...value].sort(compareMongoValues);
  const result = direction === "desc" ? sorted[sorted.length - 1] : sorted[0];
  cache?.set(value, result);
  return result;
}
function compareMongoValues(a, b, direction = "asc", arrayKeys) {
  if (Array.isArray(a)) {
    a = getArraySortValue(a, direction, arrayKeys);
  }
  if (Array.isArray(b)) {
    b = getArraySortValue(b, direction, arrayKeys);
  }
  if (Object.is(a, b) || a == null && b == null) return 0;
  const kind = typeof a;
  if ((kind === "number" || kind === "string" || kind === "bigint") && kind === typeof b)
    return a < b ? -1 : a > b ? 1 : 0;
  const typeComparison = getMongoTypeOrder(a) - getMongoTypeOrder(b);
  if (typeComparison) return Math.sign(typeComparison);
  if (a == null || b == null) {
    return a == null ? -1 : 1;
  }
  if (typeof a === "number" || typeof a === "bigint") return a < b ? -1 : a > b ? 1 : 0;
  if (typeof a === "string" || typeof a === "symbol") return compareStrings(a, b);
  if (typeof a === "boolean") {
    return Number(a) - Number(b);
  }
  if (a instanceof Date) {
    return Math.sign(a.getTime() - b.getTime());
  }
  if (a instanceof RegExp) {
    return compareStrings(a.toString(), b.toString());
  }
  if (typeof a === "object") {
    return compareMongoObjects(a, b);
  }
  return compareStrings(a, b);
}
function sortValueReader(key) {
  if (typeof key !== "string" || !key) return () => void 0;
  const path = key.replace(/\[(\d+)\]/g, ".$1").replace(/^\./, "").split(".");
  if (path.length === 1) {
    const field = path[0];
    return (record) => record !== null && typeof record === "object" && Object.hasOwn(record, field) ? record[field] : void 0;
  }
  return (record) => {
    if (record === null || typeof record !== "object") return void 0;
    for (const field of path) {
      if (record == null || typeof record !== "object" && typeof record !== "function" || !Object.hasOwn(record, field)) return void 0;
      record = record[field];
    }
    return record;
  };
}
function sortData(data, sort) {
  if (data.length < 2) return data.sort();
  const fields = Array.from(sort, ({ key, direction }) => ({
    read: sortValueReader(key),
    direction: direction === "desc" ? "desc" : "asc",
    arrayKeys: /* @__PURE__ */ new WeakMap()
  }));
  return data.sort((a, b) => {
    for (const { read, direction, arrayKeys } of fields) {
      const comparison = compareMongoValues(read(a), read(b), direction, arrayKeys);
      if (comparison) return direction === "desc" ? -comparison : comparison;
    }
    return 0;
  });
}


/***/ },

/***/ 715
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

/* harmony import */ var _utilities_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(74);


function array(method, data) {
  const storageName = data.storageConfig?.name;
  return new Promise(
    async (resolve, reject) => {
      let type = "array";
      let arrayArray = [];
      try {
        const db = await (0,_utilities_js__WEBPACK_IMPORTED_MODULE_0__/* .dbClient */ .KC)(data);
        if (!db || db.status === false) return resolve(data);
        if (data.request) data.array = data.request;
        let databases = data.database;
        if (!Array.isArray(databases)) databases = [databases];
        let databasesLength = databases.length;
        for (let database of databases) {
          if (method === "read") {
            const sql = "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';";
            process.emit("usage", {
              type: "egress",
              data: { sql },
              organizationId: data.organizationId
            });
            const res = await db.execute(sql);
            process.emit("usage", {
              type: "ingress",
              data: res.rows,
              organizationId: data.organizationId
            });
            for (let row of res.rows) {
              const tableObj = { name: row.name };
              if (data.filter && data.filter.query) {
                let isFilter = queryData(tableObj, data.filter.query);
                if (isFilter) {
                  arrayArray.push({
                    name: row.name,
                    database,
                    storage: storageName
                  });
                }
              } else {
                arrayArray.push({
                  name: row.name,
                  database,
                  storage: storageName
                });
              }
            }
            databasesLength -= 1;
            if (!databasesLength) {
              data = (0,_utilities_js__WEBPACK_IMPORTED_MODULE_0__/* .createData */ .vd)(data, arrayArray, type);
              resolve(data);
            }
          } else {
            let arrays = data.array;
            if (method === "update") arrays = Object.entries(data.array);
            if (!Array.isArray(arrays)) arrays = [arrays];
            let arraysLength = arrays.length;
            for (let array2 of arrays) {
              if (method === "create") {
                const sql = `
									CREATE TABLE IF NOT EXISTS "${array2}" (
										_id TEXT PRIMARY KEY,
										organizationId TEXT,
										data TEXT DEFAULT '{}',
										created TEXT,
										updated TEXT
									);
								`;
                process.emit("usage", {
                  type: "egress",
                  data: { sql },
                  organizationId: data.organizationId
                });
                await db.execute(sql);
                arrayArray.push({
                  name: array2,
                  database,
                  storage: storageName
                });
                arraysLength -= 1;
                if (!arraysLength) databasesLength -= 1;
                if (!databasesLength && !arraysLength) {
                  data = (0,_utilities_js__WEBPACK_IMPORTED_MODULE_0__/* .createData */ .vd)(data, arrayArray, type);
                  resolve(data);
                }
              } else {
                if (method === "update") {
                  let [oldName, newName] = array2;
                  const sql = `ALTER TABLE "${oldName}" RENAME TO "${newName}";`;
                  process.emit("usage", {
                    type: "egress",
                    data: { sql },
                    organizationId: data.organizationId
                  });
                  await db.execute(sql);
                  arrayArray.push({
                    name: newName,
                    oldName,
                    database,
                    storage: storageName
                  });
                  arraysLength -= 1;
                  if (!arraysLength) databasesLength -= 1;
                  if (!databasesLength && !arraysLength) {
                    data = (0,_utilities_js__WEBPACK_IMPORTED_MODULE_0__/* .createData */ .vd)(data, arrayArray, type);
                    resolve(data);
                  }
                }
                if (method === "delete") {
                  const sql = `DROP TABLE IF EXISTS "${array2}";`;
                  process.emit("usage", {
                    type: "egress",
                    data: { sql },
                    organizationId: data.organizationId
                  });
                  await db.execute(sql);
                  arrayArray.push({
                    name: array2,
                    database,
                    storage: storageName
                  });
                  arraysLength -= 1;
                  if (!arraysLength) databasesLength -= 1;
                  if (!databasesLength && !arraysLength) {
                    data = (0,_utilities_js__WEBPACK_IMPORTED_MODULE_0__/* .createData */ .vd)(data, arrayArray, type);
                    resolve(data);
                  }
                }
              }
            }
          }
        }
      } catch (error) {
        ;(0,_utilities_js__WEBPACK_IMPORTED_MODULE_0__/* .errorHandler */ .r_)(data, error);
        console.log(method, "error", error);
        resolve(data);
      }
    },
    (error) => {
      (0,_utilities_js__WEBPACK_IMPORTED_MODULE_0__/* .errorHandler */ .r_)(data, error);
    }
  );
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (array);

/* harmony export */ __webpack_require__.d(__webpack_exports__, [
/* harmony export */   "A", 0, /* export default binding */ __WEBPACK_DEFAULT_EXPORT__
/* harmony export */ ]);


/***/ },

/***/ 493
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

/* harmony import */ var _utilities_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(74);


function database(method, data) {
  const storageName = data.storageConfig?.name;
  return new Promise(
    async (resolve, reject) => {
      let type = "database";
      let databaseArray = [];
      try {
        const db = await (0,_utilities_js__WEBPACK_IMPORTED_MODULE_0__/* .dbClient */ .KC)(data);
        if (!db || db.status === false) return resolve(data);
        if (method === "read") {
          const sql = "PRAGMA database_list;";
          process.emit("usage", {
            type: "egress",
            data: { sql },
            organizationId: data.organizationId
          });
          const res = await db.execute(sql);
          process.emit("usage", {
            type: "ingress",
            data: res.rows,
            organizationId: data.organizationId
          });
          for (let row of res.rows) {
            const dbObj = { name: row.file ? row.file.split("/").pop() : "memory" };
            if (data.filter && data.filter.query) {
              let isFilter = queryData(dbObj, data.filter.query);
              if (isFilter) {
                databaseArray.push({
                  database: dbObj,
                  storage: storageName
                });
              }
            } else {
              databaseArray.push({
                database: dbObj,
                storage: storageName
              });
            }
          }
          resolve((0,_utilities_js__WEBPACK_IMPORTED_MODULE_0__/* .createData */ .vd)(data, databaseArray, type));
        }
        if (method === "delete") {
          const tables = await db.execute("SELECT name FROM sqlite_master WHERE type='table';");
          for (let t of tables.rows) {
            if (!t.name.startsWith("sqlite_")) {
              const sql = `DROP TABLE IF EXISTS "${t.name}";`;
              process.emit("usage", {
                type: "egress",
                data: { sql },
                organizationId: data.organizationId
              });
              await db.execute(sql);
            }
          }
          resolve({ status: true });
        }
      } catch (error) {
        ;(0,_utilities_js__WEBPACK_IMPORTED_MODULE_0__/* .errorHandler */ .r_)(data, error);
        console.log(method, "error", error);
        resolve(data);
      }
    },
    (error) => {
      (0,_utilities_js__WEBPACK_IMPORTED_MODULE_0__/* .errorHandler */ .r_)(data, error);
    }
  );
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (database);

/* harmony export */ __webpack_require__.d(__webpack_exports__, [
/* harmony export */   "A", 0, /* export default binding */ __WEBPACK_DEFAULT_EXPORT__
/* harmony export */ ]);


/***/ },

/***/ 502
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

/* unused harmony export send */
/* harmony import */ var _database_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(493);
/* harmony import */ var _array_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(715);
/* harmony import */ var _object_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(819);



async function send(data) {
  if (!data || !data.execute) {
    throw new Error("Invalid request: missing execute property.");
  }
  const [type, method] = data.execute.split(".");
  if (type === "database") return await (0,_database_js__WEBPACK_IMPORTED_MODULE_0__/* ["default"] */ .A)(method, data);
  if (type === "array") return await (0,_array_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A)(method, data);
  if (type === "object") return await (0,_object_js__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A)(method, data);
  throw new Error(`Unsupported query target type: "${type}" in execute "${data.execute}"`);
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = ({ send });

/* harmony export */ __webpack_require__.d(__webpack_exports__, [
/* harmony export */   "A", 0, /* export default binding */ __WEBPACK_DEFAULT_EXPORT__
/* harmony export */ ]);


/***/ },

/***/ 819
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

/* harmony import */ var _cocreate_utils__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(121);
/* harmony import */ var _cocreate_utils__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(594);
/* harmony import */ var _utilities_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(74);


function object(method, data) {
  const storageName = data.storageConfig?.name;
  return new Promise(
    async (resolve, reject) => {
      try {
        const db = await (0,_utilities_js__WEBPACK_IMPORTED_MODULE_2__/* .dbClient */ .KC)(data);
        if (!db || db.status === false) return resolve(data);
        let type = "object";
        let documents = [];
        if (!data["timeStamp"]) {
          data["timeStamp"] = (/* @__PURE__ */ new Date()).toISOString();
        }
        let databases = data.database;
        if (!Array.isArray(databases)) databases = [databases];
        for (let database of databases) {
          let arrays = data.array;
          if (!Array.isArray(arrays)) arrays = [arrays];
          for (let array of arrays) {
            const reference = {
              $storage: storageName,
              $database: database,
              $array: array
            };
            if (!data[type]) data[type] = [];
            else if (typeof data[type] === "string")
              data[type] = [{ _id: data[type] }];
            else if (!Array.isArray(data[type]))
              data[type] = [data[type]];
            let isFilter = !!data.filter;
            if (isFilter && !data[type].length || data.isFilter) {
              data[type].splice(0, 0, { isFilter: "isEmptyObjectFilter" });
            }
            for (let i = 0; i < data[type].length; i++) {
              let $storage = data[type][i].$storage || [];
              let $database = data[type][i].$database || [];
              let $array = data[type][i].$array || [];
              if (!Array.isArray($storage)) $storage = [data[type][i].$storage];
              if (!Array.isArray($database)) $database = [data[type][i].$database];
              if (!Array.isArray($array)) $array = [data[type][i].$array];
              if (!$storage.includes(storageName)) $storage.push(storageName);
              if (!$database.includes(database)) $database.push(database);
              if (!$array.includes(array)) $array.push(array);
              delete data[type][i].$storage;
              delete data[type][i].$database;
              delete data[type][i].$array;
              let queryFilter = isFilter ? data.filter : data[type][i].filter || null;
              let { sqlWhere, params } = compileFilterToSQL(queryFilter, data.organizationId);
              if (method === "create") {
                data[type][i] = replaceArray(data[type][i]);
                data[type][i] = (0,_cocreate_utils__WEBPACK_IMPORTED_MODULE_0__/* .dotNotationToObject */ .O)(data[type][i]);
                delete data[type][i].modified;
                const id = data[type][i]._id || `row_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                const orgId = data.organizationId;
                const created = {
                  on: new Date(data.timeStamp),
                  by: data.userId || data.clientId
                };
                const recordPayload = { ...data[type][i] };
                delete recordPayload._id;
                delete recordPayload.organizationId;
                delete recordPayload.created;
                delete recordPayload.updated;
                delete recordPayload.modified;
                const sql = `
									INSERT INTO "${array}" (_id, organizationId, data, created, updated)
									VALUES (?, ?, ?, ?, ?);
								`;
                const queryParams = [id, orgId, JSON.stringify(recordPayload), JSON.stringify(created), JSON.stringify(created)];
                process.emit("usage", {
                  type: "egress",
                  data: { sql, queryParams },
                  organizationId: data.organizationId
                });
                await db.execute({ sql, args: queryParams });
                const createdDoc = await db.execute({
                  sql: `SELECT * FROM "${array}" WHERE _id = ? AND organizationId = ?`,
                  args: [id, orgId]
                });
                if (createdDoc.rows.length > 0) {
                  const formattedDoc = parseSqlRow(createdDoc.rows[0]);
                  data[type][i] = { ...formattedDoc, $storage, $database, $array };
                }
              } else if (method === "read") {
                let sql = `SELECT * FROM "${array}" ${sqlWhere}`;
                if (data.filter && data.filter.sort) {
                  const sortClauses = data.filter.sort.map((s) => {
                    let dir = s.direction === -1 || s.direction === "desc" ? "DESC" : "ASC";
                    if (["_id", "organizationId"].includes(s.key)) {
                      return `"${s.key}" ${dir}`;
                    }
                    return `json_extract(data, '$.${s.key}') ${dir}`;
                  });
                  sql += ` ORDER BY ${sortClauses.join(", ")}`;
                }
                if (data.filter && typeof data.filter.limit === "number") {
                  sql += ` LIMIT ${data.filter.limit}`;
                }
                if (data.filter && typeof data.filter.index === "number") {
                  sql += ` OFFSET ${data.filter.index}`;
                }
                if (data[type][i]._id && !isFilter) {
                  sql = `SELECT * FROM "${array}" WHERE _id = ? AND organizationId = ?`;
                  params = [data[type][i]._id, data.organizationId];
                }
                process.emit("usage", {
                  type: "egress",
                  data: { sql, params },
                  organizationId: data.organizationId
                });
                const result = await db.execute({ sql, args: params });
                process.emit("usage", {
                  type: "ingress",
                  data: result.rows,
                  organizationId: data.organizationId
                });
                if (isFilter) {
                  for (let row of result.rows) {
                    const parsedRow = parseSqlRow(row);
                    if (data.filter && data.filter.search) {
                      let isMatch = (0,_cocreate_utils__WEBPACK_IMPORTED_MODULE_1__/* .searchData */ .Nw)(parsedRow, data.filter.search);
                      if (!isMatch) continue;
                    }
                    documents.push({
                      ...parsedRow,
                      ...reference
                    });
                  }
                } else if (result.rows.length > 0) {
                  let dbRecord = parseSqlRow(result.rows[0]);
                  if ($storage.length && data[type][i].updated && data[type][i].updated.on) {
                    let clientTime = new Date(data[type][i].updated.on);
                    let dbTime = new Date(dbRecord.updated ? dbRecord.updated.on : 0);
                    if (clientTime > dbTime) {
                      const updatedRecord = { ...dbRecord, ...data[type][i] };
                      const savedRecord = await executeUpdateTransaction(db, array, data[type][i]._id, updatedRecord, data);
                      data[type][i] = { ...savedRecord, $storage, $database, $array };
                    } else {
                      data[type][i] = { ...data[type][i], ...dbRecord, $storage, $database, $array };
                    }
                  } else {
                    data[type][i] = {
                      ...data[type][i],
                      ...dbRecord,
                      $storage,
                      $database,
                      $array
                    };
                  }
                } else {
                  data[type].splice(i, 1);
                  i--;
                }
              } else if (method === "update") {
                const updatePayload = { ...data[type][i] };
                delete updatePayload._id;
                delete updatePayload.filter;
                if (data[type][i]._id) {
                  const updatedDoc = await executeUpdateTransaction(db, array, data[type][i]._id, updatePayload, data);
                  if (updatedDoc) {
                    data[type][i] = { ...updatedDoc, $storage, $database, $array };
                  }
                } else if (isFilter) {
                  const selectSql = `SELECT _id FROM "${array}" ${sqlWhere}`;
                  process.emit("usage", {
                    type: "egress",
                    data: { selectSql, params },
                    organizationId: data.organizationId
                  });
                  const selectResult = await db.execute({ sql: selectSql, args: params });
                  for (let row of selectResult.rows) {
                    const updatedDoc = await executeUpdateTransaction(db, array, row._id, updatePayload, data);
                    if (updatedDoc) {
                      documents.push({ ...updatedDoc, ...reference });
                    }
                  }
                }
              } else if (method === "delete") {
                let sql, queryParams;
                if (data[type][i]._id) {
                  sql = `DELETE FROM "${array}" WHERE _id = ? AND organizationId = ?;`;
                  queryParams = [data[type][i]._id, data.organizationId];
                } else if (isFilter) {
                  sql = `DELETE FROM "${array}" ${sqlWhere};`;
                  queryParams = params;
                }
                if (sql) {
                  process.emit("usage", {
                    type: "egress",
                    data: { sql, queryParams },
                    organizationId: data.organizationId
                  });
                  const runResult = await db.execute({ sql, args: queryParams });
                  process.emit("usage", {
                    type: "ingress",
                    data: runResult,
                    organizationId: data.organizationId
                  });
                  if (isFilter) {
                    documents.push({ _id: data[type][i]._id, ...reference });
                  } else {
                    data[type][i] = { _id: data[type][i]._id, $storage, $database, $array };
                  }
                }
              }
            }
          }
        }
        data = (0,_utilities_js__WEBPACK_IMPORTED_MODULE_2__/* .createData */ .vd)(data, documents, type);
        resolve(data);
      } catch (error) {
        ;(0,_utilities_js__WEBPACK_IMPORTED_MODULE_2__/* .errorHandler */ .r_)(data, error);
        console.log(method, "error", error);
        resolve(data);
      }
    },
    (error) => {
      (0,_utilities_js__WEBPACK_IMPORTED_MODULE_2__/* .errorHandler */ .r_)(data, error);
    }
  );
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (object);

/* harmony export */ __webpack_require__.d(__webpack_exports__, [
/* harmony export */   "A", 0, /* export default binding */ __WEBPACK_DEFAULT_EXPORT__
/* harmony export */ ]);


/***/ },

/***/ 74
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   KC: () => (/* binding */ dbClient),
/* harmony export */   r_: () => (/* binding */ errorHandler),
/* harmony export */   vd: () => (/* binding */ createData)
/* harmony export */ });
/* unused harmony import specifier */ var queryData;
Object(function webpackMissingModule() { const e = new Error("Cannot find module '@libsql/client'"); e.code = 'MODULE_NOT_FOUND'; throw e; }());


const organizations = {};
async function dbClient(data) {
  const storageUrl = data.storageConfig?.databaseUrl || data.storageConfig?.url;
  if (storageUrl) {
    if (!organizations[data.organizationId]) {
      organizations[data.organizationId] = {};
    }
    try {
      if (!organizations[data.organizationId][storageUrl]) {
        const connectionPromise = (async () => {
          let config = { url: storageUrl };
          if (data.storageConfig?.authToken || data.authToken || data.auth_token) {
            config.authToken = data.storageConfig?.authToken || data.authToken || data.auth_token;
          }
          const client = Object(function webpackMissingModule() { const e = new Error("Cannot find module '@libsql/client'"); e.code = 'MODULE_NOT_FOUND'; throw e; }())(config);
          await client.execute("SELECT 1;");
          return client;
        })();
        organizations[data.organizationId][storageUrl] = connectionPromise;
      }
      return await organizations[data.organizationId][storageUrl];
    } catch (error) {
      console.error(
        `${data.organizationId}: Connection failed using @libsql/client`
      );
      errorHandler(data, error);
      return { status: false };
    }
  }
  errorHandler(data, "missing StorageUrl");
  return;
}
process.on("orgDeleted", (organizationId) => {
  const orgPools = organizations[organizationId];
  if (orgPools) {
    console.log(`[libSQL Utilities] Cleanup Scheduled: Initiating 5-second grace period for Org: ${organizationId}`);
    setTimeout(async () => {
      const currentPools = organizations[organizationId];
      if (!currentPools) return;
      console.log(`[libSQL Utilities] Cleanup Executing: Closing connection clients for Org: ${organizationId}`);
      const dbList = Object.values(currentPools);
      for (const dbPromise of dbList) {
        try {
          const db = await dbPromise;
          if (db && typeof db.close === "function") {
            db.close();
          }
        } catch (err) {
          console.error(`[libSQL Utilities] Error closing connection for Org ${organizationId}:`, err);
        }
      }
      delete organizations[organizationId];
      console.log(`[libSQL Utilities] Memory Cleared: Registry freed for Org: ${organizationId}`);
    }, 5e3);
  }
});
async function executeUpdateTransaction(db, arrayName, docId, rawUpdateInput, requestData) {
  try {
    const selectSql = `SELECT * FROM "${arrayName}" WHERE _id = ? AND organizationId = ?;`;
    const tx = await db.transaction("deferred");
    const currentRecordRaw = await tx.execute({ sql: selectSql, args: [docId, requestData.organizationId] });
    let currentRecord = currentRecordRaw.rows.length > 0 ? parseSqlRow(currentRecordRaw.rows[0]) : null;
    if (!currentRecord) {
      if (requestData.upsert || rawUpdateInput.upsert || rawUpdateInput.$upsert) {
        currentRecord = { _id: docId, organizationId: requestData.organizationId };
      } else {
        await tx.rollback();
        return null;
      }
    }
    const updated = {
      on: new Date(requestData.timeStamp),
      by: requestData.userId || requestData.clientId
    };
    const updatedPayload = applyMongoUpdate(currentRecord, rawUpdateInput);
    const savePayload = { ...updatedPayload };
    delete savePayload._id;
    delete savePayload.organizationId;
    delete savePayload.created;
    delete savePayload.updated;
    delete savePayload.modified;
    const updateSql = `
			UPDATE "${arrayName}"
			SET data = ?,
			    updated = ?
			WHERE _id = ? AND organizationId = ?;
		`;
    const updateParams = [JSON.stringify(savePayload), JSON.stringify(updated), docId, requestData.organizationId];
    process.emit("usage", {
      type: "egress",
      data: { sql: updateSql, updateParams },
      organizationId: requestData.organizationId
    });
    await tx.execute({ sql: updateSql, args: updateParams });
    await tx.commit();
    const finalRecordRaw = await db.execute({ sql: selectSql, args: [docId, requestData.organizationId] });
    return parseSqlRow(finalRecordRaw.rows[0]);
  } catch (error) {
    throw error;
  }
}
function applyMongoUpdate(record, updatePayload) {
  let target = { ...record };
  Object.keys(updatePayload).forEach((rawKey) => {
    if (rawKey.startsWith("$")) return;
    let cleanKey = rawKey.replace(/\[(\d+)\]/g, ".$1");
    setNestedValue(target, cleanKey, updatePayload[rawKey]);
  });
  if (updatePayload.$set) {
    Object.keys(updatePayload.$set).forEach((key) => {
      let cleanKey = key.replace(/\[(\d+)\]/g, ".$1");
      setNestedValue(target, cleanKey, updatePayload.$set[key]);
    });
  }
  if (updatePayload.$unset) {
    Object.keys(updatePayload.$unset).forEach((key) => {
      let cleanKey = key.replace(/\[(\d+)\]/g, ".$1");
      deleteNestedValue(target, cleanKey);
    });
  }
  if (updatePayload.$inc) {
    Object.keys(updatePayload.$inc).forEach((key) => {
      let cleanKey = key.replace(/\[(\d+)\]/g, ".$1");
      let currentVal = getNestedValue(target, cleanKey) || 0;
      setNestedValue(target, cleanKey, Number(currentVal) + Number(updatePayload.$inc[key]));
    });
  }
  if (updatePayload.$push) {
    Object.keys(updatePayload.$push).forEach((key) => {
      let cleanKey = key.replace(/\[(\d+)\]/g, ".$1");
      let arr = getNestedValue(target, cleanKey);
      if (!Array.isArray(arr)) arr = [];
      const pushValue = updatePayload.$push[key];
      if (pushValue && pushValue.$each) {
        let valuesToPush = pushValue.$each;
        let position = typeof pushValue.$position === "number" ? pushValue.$position : arr.length;
        arr.splice(position, 0, ...valuesToPush);
      } else {
        arr.push(pushValue);
      }
      setNestedValue(target, cleanKey, arr);
    });
  }
  if (updatePayload.$pull) {
    Object.keys(updatePayload.$pull).forEach((key) => {
      let cleanKey = key.replace(/\[(\d+)\]/g, ".$1");
      let arr = getNestedValue(target, cleanKey);
      if (Array.isArray(arr)) {
        const filterVal = updatePayload.$pull[key];
        arr = arr.filter((item) => {
          if (typeof filterVal === "object" && filterVal !== null) {
            return !queryData(item, filterVal);
          }
          return item !== filterVal;
        });
        setNestedValue(target, cleanKey, arr);
      }
    });
  }
  if (updatePayload.$addToSet) {
    Object.keys(updatePayload.$addToSet).forEach((key) => {
      let cleanKey = key.replace(/\[(\d+)\]/g, ".$1");
      let arr = getNestedValue(target, cleanKey);
      if (!Array.isArray(arr)) arr = [];
      const addValue = updatePayload.$addToSet[key];
      if (addValue && addValue.$each) {
        addValue.$each.forEach((item) => {
          if (!arr.includes(item)) arr.push(item);
        });
      } else {
        if (!arr.includes(addValue)) arr.push(addValue);
      }
      setNestedValue(target, cleanKey, arr);
    });
  }
  return target;
}
function compileFilterToSQL(filter, organizationId) {
  let clauses = ["organizationId = ?"];
  let params = [organizationId];
  if (filter && filter.query) {
    const parseConditionGroup = (queryObj, isOrJoin = false) => {
      let localClauses = [];
      if (queryObj.$or && Array.isArray(queryObj.$or)) {
        let orClauses = queryObj.$or.map((subQuery) => parseConditionGroup(subQuery)).filter((c) => c.length);
        if (orClauses.length) {
          localClauses.push("(" + orClauses.join(" OR ") + ")");
        }
      }
      if (queryObj.$and && Array.isArray(queryObj.$and)) {
        let andClauses = queryObj.$and.map((subQuery) => parseConditionGroup(subQuery)).filter((c) => c.length);
        if (andClauses.length) {
          localClauses.push("(" + andClauses.join(" AND ") + ")");
        }
      }
      for (let key in queryObj) {
        if (["$or", "$and"].includes(key)) continue;
        let value = queryObj[key];
        const targetField = ["_id", "organizationId"].includes(key) ? `"${key}"` : `json_extract(data, '$.${key}')`;
        if (value && typeof value === "object" && !Array.isArray(value)) {
          for (let op in value) {
            let operand = value[op];
            params.push(operand);
            if (op === "$gt") localClauses.push(`${targetField} > ?`);
            else if (op === "$gte") localClauses.push(`${targetField} >= ?`);
            else if (op === "$lt") localClauses.push(`${targetField} < ?`);
            else if (op === "$lte") localClauses.push(`${targetField} <= ?`);
            else if (op === "$ne") localClauses.push(`${targetField} != ?`);
            else if (op === "$in") {
              params.pop();
              const placeholders = operand.map(() => "?").join(", ");
              operand.forEach((o) => params.push(o));
              localClauses.push(`${targetField} IN (${placeholders})`);
            }
          }
        } else {
          params.push(value);
          localClauses.push(`${targetField} = ?`);
        }
      }
      return localClauses.join(isOrJoin ? " OR " : " AND ");
    };
    const processedQuery = parseConditionGroup(filter.query);
    if (processedQuery) {
      clauses.push(processedQuery);
    }
  }
  return {
    sqlWhere: clauses.length > 0 ? "WHERE " + clauses.join(" AND ") : "",
    params
  };
}
function parseSqlRow(row) {
  if (!row) return null;
  const recordData = typeof row.data === "string" ? JSON.parse(row.data) : row.data || {};
  return {
    _id: row._id,
    organizationId: row.organizationId,
    created: typeof row.created === "string" ? JSON.parse(row.created) : row.created,
    updated: typeof row.updated === "string" ? JSON.parse(row.updated) : row.updated,
    ...recordData
  };
}
function replaceArray(data = {}) {
  let object = {};
  Object.keys(data).forEach((key) => {
    object[key.replace(/\[(\d+)\]/g, ".$1")] = data[key];
  });
  return object;
}
function getNestedValue(obj, path) {
  return path.split(".").reduce((acc, part) => acc && acc[part], obj);
}
function setNestedValue(obj, path, value) {
  const parts = path.split(".");
  const last = parts.pop();
  const target = parts.reduce((acc, part) => acc[part] = acc[part] || {}, obj);
  target[last] = value;
}
function deleteNestedValue(obj, path) {
  const parts = path.split(".");
  const last = parts.pop();
  const target = parts.reduce((acc, part) => acc && acc[part], obj);
  if (target) delete target[last];
}
function createData(data, array, type) {
  if (data[type] && data[type][0] && data[type][0].isFilter === "isEmptyObjectFilter") {
    data[type].shift();
    data.isFilter = true;
  }
  let key = type !== "object" ? "name" : "_id";
  if (!Array.isArray(data[type])) {
    console.log("data[type] is not an array", type);
  } else {
    for (let i = 0; i < array.length; i++) {
      const matchIndex = data[type].findIndex((item) => item[key] === array[i][key]);
      if (matchIndex !== -1) {
        for (let $type of ["$storage", "$database", "$array"]) {
          if (!data[type][matchIndex][$type]) data[type][matchIndex][$type] = [];
          if (!Array.isArray(data[type][matchIndex][$type])) {
            data[type][matchIndex][$type] = [data[type][matchIndex][$type]];
          }
          if (!data[type][matchIndex][$type].includes(array[i][$type])) {
            data[type][matchIndex][$type].push(array[i][$type]);
          }
          delete array[i][$type];
        }
        data[type][matchIndex] = { ...data[type][matchIndex], ...array[i] };
      } else {
        data[type].push(array[i]);
      }
    }
  }
  return data;
}
function errorHandler(data, error, database, array) {
  let errorMessage = typeof error === "object" && error.message ? error.message : error;
  let errorObject = {
    message: errorMessage,
    storage: "sqlite"
  };
  if (database) errorObject.database = database;
  if (array) errorObject.array = array;
  if (Array.isArray(data.error)) {
    data.error.push(errorObject);
  } else {
    data.error = [errorObject];
  }
}



/***/ }

/******/ });
/************************************************************************/
/******/ // The module cache
/******/ const __webpack_module_cache__ = {};
/******/ 
/******/ // The require function
/******/ function __webpack_require__(moduleId) {
/******/ 	// Check if module is in cache
/******/ 	const cachedModule = __webpack_module_cache__[moduleId];
/******/ 	if (cachedModule !== undefined) {
/******/ 		return cachedModule.exports;
/******/ 	}
/******/ 	// Create a new module (and put it into the cache)
/******/ 	const module = __webpack_module_cache__[moduleId] = {
/******/ 		// no module.id needed
/******/ 		// no module.loaded needed
/******/ 		exports: {}
/******/ 	};
/******/ 
/******/ 	// Execute the module function
/******/ 	__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 
/******/ 	// Return the exports of the module
/******/ 	return module.exports;
/******/ }
/******/ 
/************************************************************************/
/******/ /* webpack/runtime/define property getters */
/******/ // define getter/value functions for harmony exports
/******/ __webpack_require__.d = (exports, definition) => {
/******/ 	if(Array.isArray(definition)) {
/******/ 		var i = 0;
/******/ 		while(i < definition.length) {
/******/ 			var key = definition[i++];
/******/ 			var binding = definition[i++];
/******/ 			var descriptor = binding === 0 ? { enumerable: true, value: definition[i++] } : { enumerable: true, get: binding };
/******/ 			if(!__webpack_require__.o(exports, key)) Object.defineProperty(exports, key, descriptor);
/******/ 		}
/******/ 	} else {
/******/ 		for(var key in definition) {
/******/ 			if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 				Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 			}
/******/ 		}
/******/ 	}
/******/ };
/******/ 
/******/ /* webpack/runtime/hasOwnProperty shorthand */
/******/ __webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop));
/******/ 
/************************************************************************/
let __webpack_exports__ = {};
/* harmony import */ var _cocreate_sqlite__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(502);

const send = (data) => {
  return _cocreate_sqlite__WEBPACK_IMPORTED_MODULE_0__/* ["default"].send */ .A.send(data);
};
/* harmony default export */ const src = ({ send });

/* harmony export */ __webpack_require__.d(__webpack_exports__, [
/* harmony export */   "A", 0, /* export default binding */ src,
/* harmony export */   "t", 0, /* binding */ send
/* harmony export */ ]);

const __webpack_exports__default = __webpack_exports__.A;
export { __webpack_exports__default as default, send };
