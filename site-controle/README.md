# Controle Único (Entrada, Saída e Feito)

Site simples + planilha única para registrar:
- o que **entra**
- o que **sai**
- o que foi **feito**

## Arquivos

- `index.html`: interface do site
- `styles.css`: estilo visual
- `app.js`: lógica do cadastro, filtros e exportação
- `controle_geral.csv`: modelo da planilha única
- `smoke-test.js`: validação rápida da estrutura
- `package.json`: scripts para rodar/testar

## Rodar localmente

```bash
cd /Users/charm.sucre/Downloads/PROJETOS/app/planilha-hospital/site-controle
npm test
npm start
```

Depois, abra no navegador:
- `http://localhost:8080`

## Como usar

1. Preencha o formulário e clique em **Salvar registro**.
2. Use os filtros por **Tipo**, **Status** e **Busca**.
3. Clique em **Exportar CSV** para baixar os dados.
4. Use **Apagar tudo** apenas quando quiser zerar a base.

## Colunas da planilha única

`id,data,tipo,categoria,descricao,quantidade,valor,responsavel,setor,status,observacoes`

## Observação

Os dados ficam salvos no `localStorage` do navegador (no dispositivo atual).
