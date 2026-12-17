import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "@babel/parser";

const root = fileURLToPath(new URL("../", import.meta.url));

function packageName(source) {
  if (
    source.startsWith(".") ||
    source.startsWith("/") ||
    source.startsWith("node:")
  ) {
    return null;
  }

  return source.startsWith("@")
    ? source.split("/").slice(0, 2).join("/")
    : source.split("/")[0];
}

function walk(directory) {
  return fs
    .readdirSync(directory, {
      withFileTypes: true,
    })
    .flatMap((entry) => {
      if (
        [
          "node_modules",
          "dist",
          ".git",
          "test-results",
          "playwright-report",
          "coverage",
        ].includes(entry.name)
      ) {
        return [];
      }

      const file = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        return walk(file);
      }

      return /\.(js|jsx|mjs)$/.test(file) ? [file] : [];
    });
}

function inspectWorkspace(name) {
  const directory = path.join(root, name);

  const pkg = JSON.parse(
    fs.readFileSync(path.join(directory, "package.json"), "utf8"),
  );

  const used = new Set();

  function register(value) {
    const dependency = packageName(value);

    if (dependency) {
      used.add(dependency);
    }
  }

  function visit(node) {
    if (!node || typeof node !== "object") {
      return;
    }

    if (
      [
        "ImportDeclaration",
        "ExportNamedDeclaration",
        "ExportAllDeclaration",
        "ImportExpression",
      ].includes(node.type) &&
      node.source?.type === "StringLiteral"
    ) {
      register(node.source.value);
    }

    if (
      node.type === "CallExpression" &&
      node.callee?.name === "require" &&
      node.arguments?.[0]?.type === "StringLiteral"
    ) {
      register(node.arguments[0].value);
    }

    for (const child of Object.values(node)) {
      if (Array.isArray(child)) {
        child.forEach(visit);
      } else if (child?.type) {
        visit(child);
      }
    }
  }

  for (const file of walk(directory)) {
    try {
      visit(
        parse(fs.readFileSync(file, "utf8"), {
          sourceType: "unambiguous",
          plugins: ["jsx"],
          createImportExpressions: true,
        }).program,
      );
    } catch (error) {
      console.warn(`Skipped ${file}: ${error.message}`);
    }
  }

  console.log(`\n${name.toUpperCase()}`);

  console.table(
    Object.keys(pkg.dependencies ?? {}).map((dependency) => ({
      dependency,

      status: used.has(dependency) ? "Referenced" : "Review removal",
    })),
  );
}

inspectWorkspace("client");
inspectWorkspace("server");
