# Todo Float Ball · dsh-todo-float-ball

**Mantenha o progresso das tarefas do DeepSeek Harness sempre à vista: uma bola flutuante arrastável, uma aba nativa «Todo» na barra lateral direita e uma cápsula compacta.**

[Documentação completa em inglês](README-en.md) · [中文](README.md)

## Novidades da v1.3.16

- **Corrigido o seguimento do idioma do sistema.** O cliente agora declara o serviço `locale`; após encerrar totalmente o DSH e abri-lo de novo, a interface segue o idioma do sistema.

- **8 idiomas conforme o sistema:** chinês, inglês, russo, japonês, espanhol, francês, alemão e português; toda a interface visível é localizada automaticamente.
- **As ferramentas de pesquisa não ficam mais presas em casos extremos.** Ferramentas somente leitura de pesquisa e clima sempre passam. Após 3 recusas consecutivas no mesmo turno, uma válvula de escape libera a continuação e zera o contador, mantendo a disciplina de escrever primeiro a lista de tarefas.
- **Estados mais legíveis:** pendente usa anel vazio cinza neutro, em andamento mantém o anel animado e concluído mantém ✓. Itens abandonados de planos anteriores vão para um histórico separado com círculo vermelho cortado. A lista ativa mostra até 10 itens; o excesso vai para o histórico.
- **Copiar para a caixa de chat:** o botão de copiar insere o texto completo da linha na posição do cursor sem enviar. Se não houver caixa disponível, usa a área de transferência.

## Visões e recursos

- **Bola flutuante:** anel percentual, `concluídos / total` e nome da tarefa em andamento; arrastável, lembra a posição e isola os estilos com Shadow DOM.
- **Cápsula:** clique direito na bola alterna entre bola e cápsula e lembra a preferência; clique para abrir o painel completo.
- **Aba nativa da barra lateral direita:** acompanha o tema claro/escuro do sistema e, por padrão, não cobre a conversa.
- **Painel de tarefas:** renomear em linha, copiar uma linha completa para o cursor, ocultar ou restaurar apenas na exibição desta sessão, históricos separados de concluídos e abandonados, até 10 itens ativos.
- **Várias sessões fixadas:** acompanhe o progresso lado a lado; layout vertical ou horizontal; renomeie ou desafixe cada uma.
- **130 recursos de pele:** opções nativas/integradas, 128 adicionais sob demanda, sincronização ou seleção independente e cor de texto forçada.
- **Atualizações manuais:** verifique pelo painel; quando houver versão nova, instale e **encerre completamente o DSH e abra-o novamente** para aplicar alterações do host ou dependências. A recarga a quente atende alterações de UI do cliente.

## Atalhos e capturas de tela

- Clique esquerdo na bola: abrir/fechar o painel. Clique direito: alternar bola/cápsula. Arrastar: mover.
- `Enter` confirma e `Esc` cancela o campo de renomeação.
- **O plugin não registra atalhos globais de teclado, combinações, clique duplo ou gestos de roda.**
- **Este plugin não oferece captura ou gravação de tela nem atalho de captura.** As imagens e o GIF foram produzidos com ferramentas externas; a barra de ferramentas e a moldura azul na imagem sobreposta pertencem à ferramenta externa, não ao plugin. Configure o atalho no sistema ou no aplicativo de captura de sua preferência.

## Instalação, compatibilidade e privacidade

- Instale pelo mercado de plugins do DSH ou pelo gerenciador do host (`plugin_manager` / `install_bundle`); não edite manualmente o perfil desktop.
- Versão atual **1.3.16**, verificada no **DSH Desktop 0.3.0-rc.4**; faixa declarada `engines.dsh >=0.2.3-0 || >=0.3.0-0`.
- **Zero telemetria:** não envia estatísticas nem conteúdo das tarefas. Consulta um espelho npm somente quando você clica manualmente em verificar atualizações.
- Licença [MIT](LICENSE). Veja a [documentação completa em inglês](README-en.md) para detalhes.
