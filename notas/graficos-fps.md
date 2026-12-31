# Sombras, relva, nuvens e árvores (0.79)

- `sombras.js`: três quadros (14, 42 e 120 m) numa folha só. O que não se mexe (`w.group`) fica guardado e refaz-se ao andar uns metros ou quando o sol roda 0,1°. Carros e pessoas desenham-se por cima em cada imagem. Uma coisa nova que se mexa deve ficar fora de `w.group`.
- `grafico.js` (Relva): os pontos ficam em folhas de números por quadrado. Com um objeto por ponto eram 4 milhões de objetos e o browser parava cerca de 1 s para os percorrer.
- `ceu.js` (Nuvens): as nuvens fazem-se numa textura, uma tira por imagem.
- `arvores.js`: só as árvores a menos de 40 m têm a copa toda.
- `vehicles.js` (adianta): os modelos de carros e motas fazem-se no menu e no ecrã de entrada, não a meio do jogo.
- Experimentado e retirado: desenhar primeiro só as distâncias. Nos testes ficou mais lento.
