# Siivousvuorot: sairauspoissaolon hallinta minidemo

Selaimessa toimiva minidemo siivousyrityksen työnjohdolle. Kun työntekijä sairastuu aamulla, työnjohtaja voi merkata tekijän sairaaksi, nähdä tyhjäksi jääneet vuorot ja löytää sopivan sijaisen. Jos sopivaa sijaista ei ole, sovellus kertoo jokaisen ehdokkaan kohdalla, miksi hän ei kelpaa.

[Demo](https://hannarepo.github.io/siivousvuoro-demo/)
 Ei vaadi kirjautumista tai tunnuksia.

## Ratkaistava ongelma
Käsin sopivan sijaisen löytäminen siivousvuorolle on työlästä ja virhealtista, koska pitää ottaa huomioon vuoron vaatimat pätevyydet, riittävät lepoajat ja päällekkäiset vuorot. Demo helpottaa työnjohdon tehtäviä automatisoimalla tarkistukset ja ehdottamalla sopivaa tekijää. Se myös kertoo syyt, jos tekijä ei kelpaa vuoron sijaiseksi.

## Demon kokeilu
Demosivulla näkyy yhden päivän siivousvuorot kolmelle eri kohteelle ja niiden tekijät. Aseta työntekijä sairaaksi "Merkitse sairaaksi"-napista, jolloin vuoro merkitään tyhjäksi.
Tämän jälkeen voit painaa "Etsi sijainen"-nappia ja sivun oikeaan reunaan tulee näkyviin sijaisehdotukset.
Mikäli sopiva sijainen löytyy, voit hänen kohdallaan painaa "Valitse sijaiseksi"-nappia ja vuoro siirtyy uudelle työntekijälle.
Mikäli sopivaa sijaista ei löydy, vuoron voi merkitä kriittiseksi "Merkitse kriittiseksi"-napilla, jolloin sivun yläosaan tulee toimintaehdotus: "Soita päivystäjälle tai siirrä vuoro".

## Tärkeimmät valinnat
- Pelkkä HTML, CSS ja JavaScript, joten sivu toimii sellaisenaan GitHub Pagesissa.
- Logiikka on erillään käyttöliittymästä. Säännöt ovat rules.js:ssä puhtaita funktioita, jotka eivät koske sivuun eivätkä muokkaa dataa.
- Selitettävä tulos. Jokainen sääntö palauttaa { ok, severity, reason }, ja käyttöliittymä näyttää reason-tekstin sellaisenaan. Käyttäjä näkee, miksi ehdokas ei kelpaa.
- Tyhjä vuoro = employeeId: null. Poissaolo ei poista vuoroa vaan vapauttaa sen, ja sijaisen etsintä käsittelee vain tällaisia vuoroja.
- Turvallinen tekstin lisäys. Tekstit asetetaan textContentilla, ei innerHTMLillä.
- Tila on vain muistissa. Sivun päivitys nollaa demon. Näin kokeilija ei jää tilaan, jota ei saa takaisin.

## Keskeneräistä
- Sairausmerkintää ei voi peruuttaa.
- Kriittisille vuoroille ei voi hakea sijaista uudeelleen.
- Rajausehtoja on vain lepoaika, päällekkäiset vuorot ja pätevyyden mukaan. Muita rajausehtoja voisi lisätä esim. maksimi viikkotyötunnit.

## Tekoälyn käyttö
Koska minulla ei ollut tällaisesta tehtävästä aiempaa kokemusta ja web-tekniikoiden tuntemukseni on hyvin rajallista, suunnittelin rajauksen ja tietorakenteen keskustelemalla tekoälyavustajan kanssa. Varmistin suunnittelussa, että ymmärrän ehdotetun koodin rakenteen ja muokkasin sitä. Toteutin sääntötarkistuksiin checkSkills ja checkRest funktiot itse.
