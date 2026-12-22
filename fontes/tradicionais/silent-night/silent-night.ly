% Stille Nacht, heilige Nacht (Silent Night). Transcrição própria do projeto Biblioteca Musical, feita nota a nota a partir da imagem da
% página 54 (hino 42) de uma edição datada de 1908 (editora Concordia Publishing House, St. Louis), tonalidade de dó maior, 6/8,
% 4 vozes, harmonizador não creditado na edição.
%   página:  https://hymnary.org/hymn/CCSL1908/42
%   imagem:  https://hymnary.org/page/fetch/CCSL1908/54/high/42
% Melodia: Franz Xaver Gruber (1787-1863). Letra: Joseph Mohr (1792-1848). A página credita "Franz Gruber, 1818" e "Joseph Mohr, 1818".
% Nada foi copiado de outra edição digital: a harmonização do Open Hymnal (que cita o Lutheran Worship de 1982) e a do Mutopia NÃO foram usadas.
% Escolhas de leitura (ver fontes/tradicionais/silent-night/ficha.md): arcos entre alturas diferentes foram mantidos como estão na página
% (compassos 6 e 10); arcos entre notas de mesma altura são ligaduras; a pausa de colcheia no fim dos compassos 10 e 12 é a da página.
% Só o subconjunto de LilyPond que tools/gerar-exemplo.py lê: quatro variáveis (Soprano, Alto, Tenor, Bass), sem polifonia nem macros.
\version "2.18.2"

\header {
	title = "Stille Nacht, heilige Nacht"
	composer = "Franz Xaver Gruber (1787-1863)"
	poet = "Joseph Mohr (1792-1848)"
	copyright = "Transcrição do projeto, a partir de uma edição de 1908 (harmonização tratada como anônima, risco B); ver ficha.md"
}

global = { \time 6/8 \key c \major }

Soprano = {
	\time 6/8 \key c \major
	g'8. a'16 g'8 e'4. |
	g'8. a'16 g'8 e'4. |
	d''4 d''8 b'4. |
	c''4 c''8 g'4. |
	a'4 a'8 c''8. b'16 a'8 |
	g'8. ( a'16 ) g'8 e'4. |
	a'4 a'8 c''8. b'16 a'8 |
	g'8. a'16 g'8 e'4. |
	d''4 d''8 f''8. d''16 b'8 |
	c''4. ( e''4 ) r8 |
	c''8. g'16 e'8 g'8. f'16 d'8 |
	c'4.~ c'4 r8 \bar "|."
}

Alto = {
	\time 6/8 \key c \major
	e'8. f'16 e'8 c'4. |
	e'8. f'16 e'8 c'4. |
	f'4 f'8 f'4. |
	e'4 e'8 e'4. |
	f'4 f'8 a'8. g'16 f'8 |
	e'8. ( f'16 ) e'8 c'4. |
	c'4 f'8 a'8. g'16 f'8 |
	e'8. f'16 e'8 c'4. |
	f'4 f'8 g'8. f'16 f'8 |
	e'4. ( g'4 ) r8 |
	e'4 c'8 e'8. d'16 b8 |
	c'4.~ c'4 r8 \bar "|."
}

Tenor = {
	\time 6/8 \key c \major
	c'4 c'8 g4. |
	c'8. c'16 c'8 g4. |
	b4 b8 d'4. |
	c'4 c'8 c'4. |
	c'4 c'8 c'8. c'16 c'8 |
	c'8. ( c'16 ) c'8 g4. |
	a4 c'8 a8. b16 c'8 |
	c'8. c'16 c'8 g4. |
	b4 b8 d'8. b16 d'8 |
	c'4. ( c'4 ) r8 |
	c'4 g8 g8. g16 f8 |
	e4.~ e4 r8 \bar "|."
}

Bass = {
	\time 6/8 \key c \major
	c4 c8 c4. |
	c8. c16 c8 c4. |
	g4 g8 g4. |
	c4 c8 c4. |
	f4 f8 f8. f16 f8 |
	c8. ( c16 ) c8 c4. |
	f4 f8 f8. f16 f8 |
	c8. c16 c8 c4. |
	g4 g8 g8. g16 g8 |
	c4. ( c4 ) r8 |
	c4 c8 g,8. g,16 g,8 |
	c4.~ c4 r8 \bar "|."
}

\score {
	\context GrandStaff <<
		\context Staff = upper <<
			\partcombine \Soprano \Alto
		>>
		\context Staff = lower <<
			\clef bass
			\partcombine \Tenor \Bass
		>>
	>>
	\layout { }
	\midi { }
}
