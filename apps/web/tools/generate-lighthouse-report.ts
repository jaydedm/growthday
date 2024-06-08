import * as fs from 'fs';
import * as path from 'path';
import startCase from 'lodash-es/startCase';
// @ts-ignore
import tablemark from 'tablemark';

async function generateLighthouseReport(): Promise<void> {
  const outputDir = path.resolve('.lighthouseci');

  console.log('outputDir', outputDir);
  console.log('outputFile', path.resolve(outputDir, 'report.txt'));

  const readFile = (...inputPaths: string[]): any =>
    JSON.parse(
      fs.readFileSync(path.resolve(outputDir, ...inputPaths), {
        encoding: 'utf-8',
      })
    );

  const assertionResults = readFile('assertion-results.json');

  const link = Object.values(readFile(outputDir, 'links.json'))[0] as string;

  const jsonTable = assertionResults.map((result: any) => {
    const obj: Record<string, any> = {};
    obj['name'] = result.auditTitle || startCase(result.auditProperty);
    obj['actual'] = Math.floor(result.actual * 100) / 100;
    obj['operator'] = result.operator;
    obj['expected'] = result.expected;
    obj['passed'] = result.passed ? '✅' : '❌';
    return obj;
  });

  const report = `
### 🚦 Lighthouse Results Summary:
${tablemark(jsonTable)}
## Detailed report: [View detailed report](${link})
`;

  fs.writeFileSync(path.resolve(outputDir, 'report.txt'), report);
}

generateLighthouseReport();
