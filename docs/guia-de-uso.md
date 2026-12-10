# 🐾 Patas Unidas — Guia de uso

Material de apoio ao treinamento de ONGs e tutores (entrega "Treinamento" da declaração de escopo).
Cada seção termina com um roteiro curto para validar a funcionalidade.

## Para tutores

### Cadastro e perfil (3.1, 3.2, 3.3)
1. Clique em **Cadastrar → Sou tutor** e preencha seus dados.
2. Em **Meu perfil**, informe:
   - **Preferências** (espécies, portes, idade, raça): usadas na seção "Combina com você".
   - **Sua casa e rotina** (moradia, quintal, outros animais, renda, horas em casa): comparadas
     com os requisitos das ONGs. Campos não informados aparecem como "?" e impedem o pedido de
     adoção em ONGs que exigem aquele item.

### Encontrar um pet (4.1)
1. Abra **Pets**. Por padrão só aparecem pets disponíveis.
2. Filtre por **estado, cidade** (aceita parte do nome), **espécie, porte e idade**. Use
   **Limpar filtros** para voltar à lista completa.
3. Logado como tutor, a seção **Combina com você** mostra até 8 pets compatíveis com suas
   preferências, priorizando o seu estado.

### Favoritar (5.1)
- Clique no **coração** no card ou na página do pet. Seus favoritos ficam em
  **menu da conta → Meus favoritos**.

### Requisitos e pedido de adoção (5.2, 5.3)
1. Na página do pet, veja os requisitos da ONG: ✓ atende, ✗ não atende, ? não informado.
2. Se atender a todos, escreva uma mensagem opcional e clique em **Solicitar adoção**.
3. Acompanhe em **menu da conta → Meus pedidos de adoção**. Enquanto pendente, o pedido pode ser
   cancelado.
4. O sistema registra o pedido e a decisão da ONG. Contrato, termo ou certificado de adoção ficam
   fora do sistema (fora do escopo).

### Excluir conta
- **Meu perfil → Excluir minha conta**. Apaga o perfil, os favoritos e os pedidos. Não tem volta.

## Para ONGs

### Cadastro e requisitos (1.1, 5.2)
1. **Cadastrar → Sou ONG**.
2. Em **Minha ONG → Editar perfil → Requisitos para adoção**, marque o que a ONG exige: não aceita
   apartamento, exige quintal, não aceita outros animais, exige renda, mínimo de horas em casa.
   Sem nada marcado, qualquer tutor pode pedir.

### Pets (1.2, 2.1, 2.2)
- **Cadastrar pet** com até 2 fotos. A página da ONG lista os disponíveis e, só para a própria
  ONG, os já adotados.

### Pedidos de adoção (5.3)
1. **Menu da conta → Pedidos de adoção** (ou o botão na página do pet).
2. Cada pedido mostra os dados do tutor, a descrição da casa, os requisitos avaliados e a mensagem.
3. **Aprovar** marca o pet como adotado, tira ele da busca e recusa os outros pedidos pendentes.
   **Recusar** só encerra aquele pedido.
4. Um pet adotado por pedido aprovado não pode voltar para "disponível".

### Excluir conta
- **Editar perfil → Excluir minha conta**. Apaga a ONG, seus pets, fotos, favoritos e pedidos.

## Roteiro de validação (critérios de aceitação)

| Critério | Como verificar |
|---|---|
| Cadastros salvam os dados corretamente | Cadastre ONG, pet e tutor; reabra as páginas e confira os dados |
| Filtros retornam só os animais certos | Combine estado + espécie + idade e confira cada card |
| Perfis editáveis e excluíveis | Edite e depois exclua uma ONG e um tutor; o login deixa de funcionar |
| Testes sem falhas impeditivas | `npm test` no backend e no frontend |
