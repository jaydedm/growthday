import typescript from '@rollup/plugin-typescript';

export default [
  {
    input: 'src/index.ts',
    output: [
      {
        file: 'dist/cjs/index.cjs',
        format: 'cjs',
      },
      {
        file: 'dist/esm/index.js',
        format: 'esm',
      }
    ],
    plugins: [
      typescript()
    ]
  }
];
