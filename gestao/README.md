# Ceará Planejados — Gestão, Orçamentos e PDF

App (PWA) da Ceará Planejados, feito no modelo do app da HR: mesmo visual preto e dourado, mesma organização (`CFG` / `DB`), PDF profissional gerado no próprio celular.

**Endereço:** https://hrmarmoresegranitos5-jpg.github.io/Cearapla/gestao/

## O que foi aproveitado dos apps antigos

- **App de vidraçaria (repositório `Ceara`)**: o cálculo de vidraçaria é o mesmo daquele app (tabela de vidros, kits, ferragens, porta de correr, janela, box, vidro fixo…), e o desenho técnico (CAD) de cada peça aparece no orçamento e no PDF. Os preços usam a mesma configuração (`ceara_cfg`): o que já foi ajustado lá vale aqui, e vice-versa. A logo também veio de lá.
- **App de orçamentos/PDF (este repositório, `Cearapla`)**: orçamentos, comprovantes e itens guardados.
- **Dados**: como os apps ficam no mesmo endereço (`hrmarmoresegranitos5-jpg.github.io`), na primeira vez que abrir no celular onde os apps antigos eram usados, o app mostra "Encontrei … Quer trazer tudo para cá?". Nada é apagado nos apps antigos. Dá para procurar de novo em Ajustes → Dados.

## O que ele faz

- **Orçamento com cálculo automático** em 4 tipos de item:
  - 🪚 **Marcenaria**: escolhe o móvel (aéreo, balcão, torre, guarda-roupa, painel, gabinete, closet…), coloca largura × altura × profundidade, portas, gavetas e prateleiras. O app calcula os m² de chapa (caixa, frentes e fundo, com % de perda) × preço por m², e sugere as ferragens (dobradiças, corrediças, puxadores). Se já souber os m², é só digitar.
  - 🪟 **Vidraçaria**: porta pivotante, de correr, janela, box, espelho, basculante, guarda-corpo e vidro comum, com a tabela de vidros e kits que a Ceará já usava.
  - 🔩 **Serralheria**: portão, grade, guarda-corpo, corrimão, cobertura, escada… por m², por metro ou por unidade, com pintura, motor, fechadura e instalação.
  - ✏️ **Item livre**: descrição + valor.
- **Política de preço**: o valor do projeto é o preço cheio, parcelável sem juros no cartão (até 10× por padrão); à vista tem desconto (10% por padrão). O PDF deixa claro que é **desconto à vista**.
- **Desenho técnico** de cada item (`cp-cad.js`): vista frontal cotada; na marcenaria também a lateral, portas com o símbolo de abertura, gavetas, prateleiras e rodapé; na vidraçaria folhas fixas e móveis, setas de correr, pivôs, puxadores e cor do vidro; na serralheria portão, grade, guarda-corpo, corrimão, cobertura e escada. Aparece enquanto você preenche o item, na lista do orçamento, na ficha e no PDF (dá para desligar no PDF).
- **PDF profissional** (preto/dourado): cabeçalho com logo, cliente, itens agrupados por tipo, valor do projeto + parcelas, card à vista com selo de desconto, como pagar, etapas de trabalho, prazo, validade, garantia, observações e assinaturas. O cliente **não vê** os preços por m² — só a descrição e o valor (dá pra esconder o valor de cada item).
- **Gestão**: situação de cada serviço (Orçamento → Fechado → Em produção → Entregue / Não fechou), "fechou por quanto?", pagamentos com **recibo em PDF** (valor por extenso, quanto já pagou e quanto falta), lista do que falta receber, clientes com histórico, avisos de orçamento vencendo.
- **Ajustes**: todos os preços, dados da empresa, logo, desconto, parcelas, prazos e textos do PDF.
- **Cópia de segurança** e **importação do app antigo** (o arquivo `cearapla-copia-….json` do app de orçamentos anterior entra aqui com orçamentos e comprovantes).

## Antes de usar

Os preços de **marcenaria e serralheria** vieram com valores de partida. Abra **Ajustes → Marcenaria** e **Ajustes → Serralheria**, coloque os preços reais e toque em "Já conferi os preços". Os preços de vidraçaria são os da tabela que a Ceará já usava.

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `index.html` | Estrutura do app |
| `styles.css` | Visual |
| `cp-util.js` | Formatação, datas, valor por extenso, avisos e janelas |
| `cp-config.js` | Preços e dados (CFG) + tela de Ajustes |
| `cp-db.js` | Dados salvos (orçamentos, clientes, pagamentos), cópia e importação |
| `cp-vid-motor.js` | Motor de vidraçaria + desenho CAD, reaproveitado do app de vidraçaria |
| `cp-calc.js` | Cálculos de marcenaria, vidraçaria, serralheria e totais |
| `cp-cad.js` | Desenho técnico (SVG) de cada item |
| `cp-importar.js` | Traz os dados dos apps antigos |
| `cp-orcamento.js` | Tela de orçamento e janela de itens |
| `cp-pdf.js` | PDF do orçamento e do recibo |
| `cp-gestao.js` | Início, serviços, ficha, pagamentos e clientes |
| `cp-app.js` | Navegação e inicialização |
| `sw.js` / `manifest.json` / ícones | Instalação no celular e uso sem internet |

## Publicação

Está na pasta `gestao/` do repositório `Cearapla` (GitHub Pages da branch `main`). O app antigo de orçamentos continua na raiz, sem mudanças. No celular: abra o endereço → menu → "Adicionar à tela inicial".

O service worker é "rede primeiro": quando atualizar os arquivos, o celular pega a versão nova sozinho (não precisa trocar número de versão). Para gerar PDF a primeira vez precisa de internet (as bibliotecas de PDF são baixadas e depois ficam guardadas).

## Onde ficam os dados

No próprio aparelho (localStorage). Faça a cópia de segurança toda semana — o app avisa quando passar de 7 dias.
