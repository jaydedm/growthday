import type { Config } from "jest";

const config: Config = {
  preset: "ts-jest",
  testEnvironment: "node",
  collectCoverage: false,
  moduleDirectories: ["node_modules"],
  modulePaths: ["<rootDir>"],
  roots: ["<rootDir>"],
  testMatch: ["**/?(*.)+(test).[tj]s?(x)"],
};

module.exports = config;
