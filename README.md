# Clientes Banestes

Sistema web desenvolvido para o processo seletivo de estágio do Banestes, tendo como objetivo consultar clientes, contas e agências

Os dados são lidos em tempo real de uma planilha do Google (em formato CSV) e tratados antes de serem exibidos.

## Funcionalidades


- Lista de clientes com os dados principais, busca por nome ou CPF/CNPJ e paginação de 10 em 10.
- Página de detalhes com todas as informações do cliente, suas contas (com saldo total) e sua agência.
- Cadastro de novo cliente com validação, salvo apenas em memória (some ao recarregar a página).
- Layout responsivo (no celular, a tabela vira cartões) e cuidados de acessibilidade testados pelo Lighthouse.
- CPFs parcialmente ocultos por padrão, com opção de revelar (privacidade, LGPD). O CNPJ aparece completo, por ser um dado público.

## Tecnologias

- **Vite + React + TypeScript**: estrutura do projeto, como pedido no enunciado.
- **PapaParse**: leitura do CSV.
- **React Router**: navegação entre as páginas sem recarregar.
- **React Hook Form + Zod**: formulário de cadastro e validação.
- **CSS puro com variáveis**: visual do sistema, sem bibliotecas extras.

## Como rodar

Pré-requisito: Node.js instalado.

```bash
npm install
npm run dev
```

Depois, abra o endereço que aparecer no terminal (normalmente `http://localhost:5173`).

## Tratamento dos dados

A planilha tem algumas inconsistências. Estas foram as decisões tomadas:

| Situação | Decisão |
| --- | --- |
| CPFs com menos de 11 dígitos (o Google Sheets remove os zeros à esquerda) | Completo com zeros até 11 (CPF) ou 14 (CNPJ), no cliente e na conta, para que eles continuem se encontrando |
| CPF e CNPJ na mesma coluna | Identifico pelo número de dígitos e formato cada um do seu jeito |
| Datas no formato `AAAA-MM-DD` | Monto a data no horário local, para evitar que ela apareça um dia antes por causa do fuso horário|
| RG vazio em| Tratado como campo opcional (não aparece nos detalhes) |
| RG "ISENTO" (empresas) | Mantido, pois é uma informação real |
| Cliente com agência inexistente (código 9999) | O cliente é mantido, e a página de detalhes avisa que a agência não foi encontrada |
| Conta com CPF "0" (CNT-108) | Descartada, pois não pertence a nenhum cliente |
| Linhas com dados essenciais inválidos | Descartadas, com um aviso no console |
| Colunas vazias sobrando no CSV | Ignoradas |

## Organização das pastas

```
src/
  components/   componentes reutilizáveis (Layout, Paginacao, Campo)
  context/      dados compartilhados entre as páginas
  pages/        as páginas do sistema
  schemas/      regras de validação do cadastro
  services/     busca dos dados na planilha
  types/        interfaces Cliente, Conta e Agencia
  utils/        normalização e formatação dos dados
```

## O que eu faria com mais tempo

- Testes automatizados para as funções de normalização.
- Ordenação da lista por nome.
- Ocultar parte do CPF na tela colocando ***, por causa da LGPD.