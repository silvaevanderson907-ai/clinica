const fs = require('fs');
const path = require('path');

const base = __dirname;
const requiredFiles = [
  'index.html',
  'styles.css',
  'app.js',
  'controle_geral.csv',
  'README.md',
  'package.json'
];

for (const file of requiredFiles) {
  const full = path.join(base, file);
  if (!fs.existsSync(full)) {
    console.error(`FALHOU: arquivo ausente -> ${file}`);
    process.exit(1);
  }
}

const html = fs.readFileSync(path.join(base, 'index.html'), 'utf8');
const js = fs.readFileSync(path.join(base, 'app.js'), 'utf8');
const csv = fs.readFileSync(path.join(base, 'controle_geral.csv'), 'utf8');

if (!html.includes('id="registro-form"')) {
  console.error('FALHOU: formulário principal não encontrado em index.html');
  process.exit(1);
}

if (!js.includes('localStorage') || !js.includes('exportar-csv')) {
  console.error('FALHOU: recursos esperados não encontrados em app.js');
  process.exit(1);
}

const header = csv.split('\n')[0].trim();
const expectedHeader = 'id,data,tipo,categoria,descricao,quantidade,valor,responsavel,setor,status,observacoes';
if (header !== expectedHeader) {
  console.error('FALHOU: cabeçalho do CSV fora do padrão esperado');
  process.exit(1);
}

console.log('OK: smoke test passou. Estrutura pronta para uso.');
