import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "@babel/parser";

const root = fileURLToPath(new URL("../", import.meta.url));

const directories = [
  "client/src",
  "client/tests",
  "client/e2e",
  "client/scripts",
  "client/benchmarks",
  "server/src",
  "server/tests",
  "scripts",
];

const extensions = new Set([".js", ".jsx", ".mjs"]);

const modules = new Map();
const failures = [];

function walk(directory) {
  if (!fs.existsSync(directory)) {
    return [];
  }

  return fs
    .readdirSync(directory, {
      withFileTypes: true,
    })
    .flatMap((entry) => {
      const target = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        if (["node_modules", "dist", ".git"].includes(entry.name)) {
          return [];
        }

        return walk(target);
      }

      return extensions.has(path.extname(target)) ? [target] : [];
    });
}

function resolveRelative(file, source) {
  const cleanSource = source.split(/[?#]/)[0];

  const target = path.resolve(path.dirname(file), cleanSource);

  const candidates = [
    target,
    `${target}.js`,
    `${target}.jsx`,
    `${target}.mjs`,
    path.join(target, "index.js"),
    path.join(target, "index.jsx"),
  ];

  return candidates.find(
    (candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile(),
  );
}

function nameOf(node) {
  return node?.name ?? node?.value;
}

function readBindingNames(node) {
  if (!node) return [];

  switch (node.type) {
    case "Identifier":
      return [node.name];

    case "ObjectPattern":
      return node.properties.flatMap((property) =>
        readBindingNames(property.value ?? property.argument),
      );

    case "ArrayPattern":
      return node.elements.flatMap(readBindingNames);

    case "AssignmentPattern":
      return readBindingNames(node.left);

    case "RestElement":
      return readBindingNames(node.argument);

    default:
      return [];
  }
}

function inspect(file) {
  const ast = parse(fs.readFileSync(file, "utf8"), {
    sourceType: "module",
    plugins: ["jsx"],
    createImportExpressions: true,
  });

  const imports = [];
  const exports = new Set();
  const starExports = [];

  for (const node of ast.program.body) {
    if (node.type === "ImportDeclaration") {
      imports.push({
        source: node.source.value,

        names: node.specifiers.flatMap((item) => {
          if (item.type === "ImportDefaultSpecifier") {
            return ["default"];
          }

          if (item.type === "ImportSpecifier") {
            return [nameOf(item.imported)];
          }

          return [];
        }),
      });
    }

    if (node.type === "ExportDefaultDeclaration") {
      exports.add("default");
    }

    if (node.type === "ExportNamedDeclaration") {
      const declaration = node.declaration;

      if (declaration?.id) {
        exports.add(declaration.id.name);
      }

      if (declaration?.type === "VariableDeclaration") {
        for (const item of declaration.declarations) {
          for (const name of readBindingNames(item.id)) {
            exports.add(name);
          }
        }
      }

      for (const item of node.specifiers) {
        exports.add(nameOf(item.exported));
      }

      if (node.source) {
        imports.push({
          source: node.source.value,

          names: node.specifiers
            .filter((item) => item.type === "ExportSpecifier")
            .map((item) => nameOf(item.local)),
        });
      }
    }

    if (node.type === "ExportAllDeclaration") {
      starExports.push(node.source.value);

      imports.push({
        source: node.source.value,
        names: [],
      });
    }
  }

  function visit(node) {
    if (!node || typeof node !== "object") {
      return;
    }

    if (
      node.type === "ImportExpression" &&
      node.source.type === "StringLiteral"
    ) {
      imports.push({
        source: node.source.value,
        names: [],
      });
    }

    for (const value of Object.values(node)) {
      if (Array.isArray(value)) {
        value.forEach(visit);
      } else if (value?.type) {
        visit(value);
      }
    }
  }

  visit(ast.program);

  return {
    imports,
    exports,
    starExports,
  };
}

for (const directory of directories) {
  for (const file of walk(path.join(root, directory))) {
    try {
      modules.set(file, inspect(file));
    } catch (error) {
      failures.push({
        file: path.relative(root, file),
        issue: error.message,
      });
    }
  }
}

function hasExport(file, name, visited = new Set()) {
  const key = `${file}:${name}`;

  if (visited.has(key)) {
    return false;
  }

  visited.add(key);

  const info = modules.get(file);

  if (!info) return false;

  if (info.exports.has(name)) {
    return true;
  }

  if (name === "default") {
    return false;
  }

  return info.starExports.some((source) => {
    const target = resolveRelative(file, source);

    return target && hasExport(target, name, visited);
  });
}

for (const [file, info] of modules) {
  for (const item of info.imports) {
    if (!item.source.startsWith(".")) {
      continue;
    }

    const target = resolveRelative(file, item.source);

    if (!target) {
      failures.push({
        file: path.relative(root, file),

        issue: `Missing import: ${item.source}`,
      });

      continue;
    }

    if (!extensions.has(path.extname(target))) {
      continue;
    }

    for (const name of item.names) {
      if (!hasExport(target, name)) {
        failures.push({
          file: path.relative(root, file),

          issue: `Missing export "${name}" from ${item.source}`,
        });
      }
    }
  }
}

console.log(`Inspected ${modules.size} modules.`);

if (failures.length) {
  console.table(failures);
  process.exitCode = 1;
} else {
  console.log("Relative import/export checks passed.");
}
