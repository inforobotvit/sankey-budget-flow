import { useState, useEffect, useRef, useCallback } from "react";
import * as d3 from "d3";

const SANKEY_DATA = {"nodes":[{"name":"Зарплата","layer":0,"amount":1476748,"details":["27.11.2025 — Заработная плата: 154 591 ₽","08.03.2026 — Заработная плата: 110 195 ₽","01.11.2025 — Заработная плата: 128 260 ₽","04.12.2025 — Заработная плата: 124 516 ₽","22.04.2026 — Заработная плата: 161 604 ₽","07.03.2026 — Заработная плата: 157 284 ₽","26.11.2025 — Заработная плата: 172 855 ₽","11.03.2026 — Заработная плата: 114 670 ₽","13.11.2025 — Заработная плата: 138 875 ₽","17.12.2025 — Заработная плата: 110 541 ₽"]},{"name":"Переводы от К.М.","layer":0,"amount":318496,"details":["10.01.2026 — Перевод от К. Мария Сергеевна: 54 119 ₽","10.01.2026 — Перевод от К. Мария Сергеевна: 51 714 ₽","25.01.2026 — Перевод от К. Мария Сергеевна: 50 674 ₽","06.11.2025 — Перевод от К. Мария Сергеевна: 59 786 ₽","11.02.2026 — Перевод от К. Мария Сергеевна: 48 793 ₽","31.10.2025 — Перевод от К. Мария Сергеевна: 53 410 ₽"]},{"name":"Переводы от П.И.П.","layer":0,"amount":61030,"details":["07.01.2026 — Перевод от П. Игорь Петрович: 18 707 ₽","18.12.2025 — Перевод от П. Игорь Петрович: 20 084 ₽","15.10.2025 — Перевод от П. Игорь Петрович: 22 239 ₽"]},{"name":"Переводы от В.О.Д.","layer":0,"amount":40713,"details":["09.11.2025 — Перевод от В. Ольга Дмитриевна: 9 740 ₽","10.01.2026 — Перевод от В. Ольга Дмитриевна: 10 051 ₽","08.04.2026 — Перевод от В. Ольга Дмитриевна: 10 643 ₽","16.12.2025 — Перевод от В. Ольга Дмитриевна: 10 280 ₽"]},{"name":"Переводы от С.Т.А.","layer":0,"amount":39695,"details":["04.01.2026 — Перевод от С. Татьяна Алексеевна: 20 358 ₽","13.04.2026 — Перевод от С. Татьяна Алексеевна: 19 337 ₽"]},{"name":"Перевод с ВТБ","layer":0,"amount":33888,"details":["23.03.2026 — ВТБ. Операция по счету ****0000: 33 888 ₽"]},{"name":"Со вклада","layer":0,"amount":43996,"details":["28.01.2026 — SBERBANK ONL@IN VKLAD-KARTA: 20 780 ₽","10.01.2026 — SBERBANK ONL@IN VKLAD-KARTA: 23 216 ₽"]},{"name":"Прочие переводы","layer":0,"amount":9334,"details":["12.12.2025 — Перевод от Е.: 2 174 ₽","20.10.2025 — Перевод от А.: 2 123 ₽","08.02.2026 — Перевод от Б.: 1 312 ₽","12.03.2026 — Перевод от Е.: 1 314 ₽","08.02.2026 — Перевод от М.: 1 650 ₽"]},{"name":"Возвраты","layer":0,"amount":4507,"details":["09.12.2025 — AVITO: 2 584 ₽","16.01.2026 — SBSCR_МТС: 1 026 ₽"]},{"name":"Переводы от Н.Д.И.","layer":0,"amount":3445,"details":["10.02.2026 — Перевод от Н. Дмитрий Иванович: 3 445 ₽"]},{"name":"Бюджет","layer":1,"amount":2031852,"details":["Всего доходов: 2 031 852 ₽","Всего расходов: 2 152 717 ₽","Баланс: -120 865 ₽"]},{"name":"Сын","layer":2,"amount":428782,"details":["05.01.2026 — Учёба (Сбер): 95 159 ₽","06.12.2025 — Учёба (Сбер): 95 159 ₽","26.11.2025 — Учёба (Сбер): 95 159 ₽","29.03.2026 — Учёба (Сбер): 95 159 ₽","16.04.2026 — Учёба (Сбер): 95 159 ₽","23.02.2026 — Перевод: 1 786 ₽","14.12.2025 — Перевод: 3 978 ₽","01.03.2026 — Перевод: 3 007 ₽","26.01.2026 — Перевод: 1 675 ₽","... и ещё 3 операции"],"count":12},{"name":"Т-Банк","layer":2,"amount":476489,"details":["Получено со Сбера: 476 489 ₽","Потрачено: 192 223 ₽","Остаток / накопления: 284 266 ₽"],"count":34},{"name":"Продукты","layer":2,"amount":301298,"details":["17.01.2026 — DIKSI 4521: 3 980 ₽","04.11.2025 — LENTA EXPO: 7 131 ₽","14.11.2025 — VKUSVILL: 6 485 ₽","13.03.2026 — PYATEROCHKA 18432: 3 097 ₽","04.02.2026 — PYATEROCHKA 18432: 3 770 ₽","02.03.2026 — PYATEROCHKA 18432: 7 042 ₽","11.04.2026 — PYATEROCHKA 18432: 5 978 ₽","12.02.2026 — AZBUKA VKUSA: 4 304 ₽","10.03.2026 — PEREKRESTOK LENINSKY: 3 686 ₽","22.10.2025 — PEREKRESTOK LENINSKY: 5 364 ₽","09.12.2025 — PYATEROCHKA 18432: 2 500 ₽","09.04.2026 — PEREKRESTOK LENINSKY: 3 593 ₽","07.11.2025 — MAGNIT 7291: 2 813 ₽","03.12.2025 — AZBUKA VKUSA: 4 856 ₽","23.02.2026 — AZBUKA VKUSA: 7 075 ₽","... и ещё 126 операций"],"count":141},{"name":"Семья: Мария Серг.","layer":2,"amount":199904,"details":["10.03.2026 — Перевод для Мария Серг.: 19 553 ₽","24.02.2026 — Перевод для Мария Серг.: 18 504 ₽","16.10.2025 — Перевод для Мария Серг.: 22 533 ₽","01.01.2026 — Перевод для Мария Серг.: 18 568 ₽","18.03.2026 — Перевод для Мария Серг.: 22 763 ₽","22.03.2026 — Перевод для Мария Серг.: 12 963 ₽","26.03.2026 — Перевод для Мария Серг.: 24 797 ₽","25.10.2025 — Перевод для Мария Серг.: 15 058 ₽","11.03.2026 — Перевод для Мария Серг.: 14 236 ₽","08.12.2025 — Перевод для Мария Серг.: 19 392 ₽"],"count":10},{"name":"Семья: Надежда Вас.","layer":2,"amount":168872,"details":["25.10.2025 — Перевод для Надежда Вас.: 42 096 ₽","24.02.2026 — Перевод для Надежда Вас.: 21 631 ₽","26.03.2026 — Перевод для Надежда Вас.: 20 663 ₽","15.11.2025 — Перевод для Надежда Вас.: 43 195 ₽","26.11.2025 — Перевод для Надежда Вас.: 33 386 ₽"],"count":5},{"name":"Еда вне дома","layer":2,"amount":119126,"details":["16.12.2025 — BURGERKING: 2 689 ₽","25.11.2025 — SHOKOLADNICA: 2 869 ₽","22.01.2026 — PHOBO: 1 346 ₽","11.04.2026 — TEREMOK: 2 165 ₽","16.01.2026 — SUSHIWOK: 1 371 ₽","10.11.2025 — TEREMOK: 858 ₽","19.12.2025 — SHOKOLADNICA: 1 996 ₽","15.03.2026 — TEREMOK: 1 068 ₽","21.02.2026 — YAKITORIYA: 874 ₽","07.11.2025 — SUSHIWOK: 1 604 ₽","02.03.2026 — CHAIHONA N1: 2 019 ₽","17.02.2026 — BURGERKING: 2 156 ₽","04.03.2026 — TANUKIFAMILY: 2 758 ₽","22.12.2025 — TANUKIFAMILY: 1 245 ₽","19.01.2026 — DODO PIZZA: 1 720 ₽","... и ещё 220 операций"],"count":235},{"name":"Семья: Светлана Ник.","layer":2,"amount":48643,"details":["24.10.2025 — Перевод для Светлана Ник.: 15 673 ₽","24.02.2026 — Перевод для Светлана Ник.: 10 678 ₽","13.12.2025 — Перевод для Светлана Ник.: 13 168 ₽"],"count":3},{"name":"Мелкие расходы","layer":2,"amount":361515,"details":["Всего: 361 515 ₽","17 категорий расходов"]},{"name":"Инвестиции","layer":3,"amount":89463,"details":["Всего: 89 463 ₽ (7 оп.)"],"count":7},{"name":"Внутр. переводы Т","layer":3,"amount":60036,"details":["Всего: 60 036 ₽ (13 оп.)"],"count":13},{"name":"Продукты (Т)","layer":3,"amount":15828,"details":["Всего: 15 828 ₽ (2 оп.)"],"count":2},{"name":"Питомцы (Т)","layer":3,"amount":11440,"details":["Всего: 11 440 ₽ (3 оп.)"],"count":3},{"name":"Здоровье (Т)","layer":3,"amount":4228,"details":["Всего: 4 228 ₽ (1 оп.)"],"count":1},{"name":"Инвесткопилка","layer":3,"amount":3894,"details":["Всего: 3 894 ₽ (15 оп.)"],"count":15},{"name":"Еда вне дома (Т)","layer":3,"amount":1840,"details":["Всего: 1 840 ₽ (4 оп.)"],"count":4},{"name":"Благотворит. (Т)","layer":3,"amount":1745,"details":["Всего: 1 745 ₽ (1 оп.)"],"count":1},{"name":"Подписка T-Bank","layer":3,"amount":1342,"details":["Всего: 1 342 ₽ (5 оп.)"],"count":5},{"name":"Покупки онлайн (Т)","layer":3,"amount":1304,"details":["Всего: 1 304 ₽ (1 оп.)"],"count":1},{"name":"Связь МТС (Т)","layer":3,"amount":1103,"details":["Всего: 1 103 ₽ (1 оп.)"],"count":1},{"name":"Образование","layer":3,"amount":41532,"details":["15.12.2025 — IP KURSOV DMITRIY IGOR: 14 894 ₽","27.12.2025 — IP KURSOV DMITRIY IGOR: 12 896 ₽","09.03.2026 — IP KURSOV DMITRIY IGOR: 13 297 ₽"],"count":3},{"name":"Здоровье и красота","layer":3,"amount":34392,"details":["02.04.2026 — GORZDRAV_3241: 3 000 ₽","23.02.2026 — GORZDRAV_3241: 3 574 ₽","09.12.2025 — GORZDRAV_3241: 3 469 ₽","12.04.2026 — APTEKA PLUS: 2 163 ₽","01.03.2026 — STOLICHKA: 2 017 ₽","17.04.2026 — STOLICHKA: 2 656 ₽","17.01.2026 — GORZDRAV_3241: 1 783 ₽","13.02.2026 — STOLICHKA: 1 680 ₽","10.01.2026 — APTEKA PLUS: 2 935 ₽","24.12.2025 — VIVA FARMA: 2 754 ₽","05.02.2026 — GORZDRAV_3241: 1 823 ₽","24.03.2026 — RIGLA: 1 663 ₽","04.01.2026 — RIGLA: 1 900 ₽"],"count":13},{"name":"Прочие расходы","layer":3,"amount":36365,"details":["Всего: 36 365 ₽ (1 оп.)"],"count":1},{"name":"Дом и питомцы","layer":3,"amount":56529,"details":["Всего: 56 529 ₽ (10 оп.)"],"count":10},{"name":"Отдых и развлечения","layer":3,"amount":43035,"details":["19.11.2025 — Icanfitness: 32 446 ₽","24.10.2025 — LITRES.RU: 201 ₽","02.04.2026 — LITRES.RU: 449 ₽","30.10.2025 — LITRES.RU: 449 ₽","30.01.2026 — LITRES.RU: 449 ₽","25.11.2025 — LITRES.RU: 201 ₽","05.12.2025 — LITRES.RU: 201 ₽","08.12.2025 — LITRES.RU: 388 ₽","23.02.2026 — LITRES.RU: 449 ₽","24.04.2026 — LITRES.RU: 201 ₽","05.01.2026 — LITRES.RU: 449 ₽","08.11.2025 — LITRES.RU: 201 ₽","22.01.2026 — LITRES.RU: 201 ₽","01.02.2026 — LITRES.RU: 388 ₽","22.11.2025 — LITRES.RU: 201 ₽","04.04.2026 — LITRES.RU: 388 ₽","... и ещё 20 операций"],"count":36},{"name":"Мероприятия","layer":3,"amount":47089,"details":["Всего: 47 089 ₽ (1 оп.)"],"count":1},{"name":"ЖКХ","layer":3,"amount":33291,"details":["05.01.2026 — OnliPay: 4 055 ₽","11.01.2026 — OnliPay: 3 611 ₽","08.02.2026 — OnliPay: 4 289 ₽","06.03.2026 — OnliPay: 4 205 ₽","02.11.2025 — OnliPay: 2 686 ₽","30.12.2025 — OnliPay: 2 546 ₽","24.01.2026 — OnliPay: 3 785 ₽","07.01.2026 — OnliPay: 3 541 ₽","06.03.2026 — OnliPay: 3 099 ₽","09.03.2026 — OnliPay: 2 838 ₽"],"count":10},{"name":"Покупки онлайн","layer":3,"amount":19370,"details":["26.03.2026 — Aliexpress: 2 470 ₽","11.03.2026 — plati.market: 3 487 ₽","01.04.2026 — AVITO: 2 092 ₽","12.11.2025 — KPB.SBP: 2 719 ₽","10.04.2026 — Aliexpress: 2 953 ₽","06.01.2026 — KPB.SBP: 2 825 ₽","26.12.2025 — plati.market: 1 926 ₽","03.12.2025 — VTB QR PAY: 2 820 ₽"],"count":8},{"name":"Связь и интернет","layer":3,"amount":19657,"details":["06.02.2026 — MTS: 2 053 ₽","04.12.2025 — MTS: 1 861 ₽","04.02.2026 — MTS: 2 145 ₽","04.01.2026 — MTS: 1 476 ₽","10.03.2026 — MTS: 1 953 ₽","14.02.2026 — MTS: 1 725 ₽","09.12.2025 — MTS: 1 758 ₽","25.03.2026 — MTS: 1 957 ₽","09.01.2026 — MTS: 1 962 ₽","12.03.2026 — MTS: 1 351 ₽","12.12.2025 — MTS: 1 584 ₽"],"count":11},{"name":"Подписки и сервисы","layer":3,"amount":16415,"details":["24.11.2025 — LEONARDO: 522 ₽","31.01.2026 — LEONARDO: 791 ₽","13.04.2026 — YANDEX*360: 964 ₽","29.01.2026 — Автоплатёж МТС: 653 ₽","14.04.2026 — LEONARDO: 1 078 ₽","16.11.2025 — Автоплатёж МТС: 636 ₽","03.04.2026 — Автоплатёж МТС: 525 ₽","16.12.2025 — LEONARDO: 792 ₽","05.02.2026 — Изифинанс Глобал: 1 141 ₽","10.03.2026 — Автоплатёж МТС: 895 ₽","06.04.2026 — Автоплатёж МТС: 1 038 ₽","10.03.2026 — YANDEX*360: 981 ₽","04.02.2026 — SBERPRIME: 986 ₽","20.03.2026 — Изифинанс Глобал: 810 ₽","02.12.2025 — Автоплатёж МТС: 543 ₽","... и ещё 5 операций"],"count":20},{"name":"Наличные","layer":3,"amount":15631,"details":["Всего: 15 631 ₽ (1 оп.)"],"count":1},{"name":"Одежда","layer":3,"amount":12651,"details":["01.01.2026 — FAMILIA 294: 9 531 ₽","31.12.2025 — FAMILIA: 3 253 ₽"],"count":2},{"name":"Транспорт","layer":3,"amount":13830,"details":["04.12.2025 — Moskva Metro: 7 932 ₽","07.12.2025 — Mos.Transport: 79 ₽","25.10.2025 — Mos.Transport: 478 ₽","06.01.2026 — Mos.Transport: 478 ₽","27.01.2026 — Mos.Transport: 79 ₽","12.02.2026 — Mos.Transport: 79 ₽","06.03.2026 — Mos.Transport: 478 ₽","22.10.2025 — Mos.Transport: 478 ₽","20.02.2026 — Mos.Transport: 478 ₽","14.03.2026 — Mos.Transport: 79 ₽","28.01.2026 — Mos.Transport: 478 ₽","02.02.2026 — Mos.Transport: 79 ₽","28.01.2026 — Mos.Transport: 478 ₽","02.04.2026 — Mos.Transport: 478 ₽","17.12.2025 — Mos.Transport: 79 ₽","... и ещё 20 операций"],"count":35},{"name":"Хостинг и IT","layer":3,"amount":12286,"details":["17.02.2026 — БЕГЕТ: 5 278 ₽","24.10.2025 — БЕГЕТ: 5 038 ₽","09.12.2025 — БЕГЕТ: 2 378 ₽","03.11.2025 — Your.VPN: 397 ₽"],"count":5},{"name":"Налоги","layer":3,"amount":5665,"details":["Всего: 5 665 ₽ (3 оп.)"],"count":3},{"name":"Благотворительность","layer":3,"amount":1275,"details":["Всего: 1 275 ₽ (2 оп.)"],"count":2},{"name":"Страховка","layer":3,"amount":1430,"details":["Всего: 1 430 ₽ (1 оп.)"],"count":1},{"name":"Прочие переводы","layer":2,"amount":48088,"details":["Всего: 48 088 ₽ (34 оп.)"],"count":34}],"links":[{"source":0,"target":10,"value":1476748},{"source":1,"target":10,"value":318496},{"source":2,"target":10,"value":61030},{"source":3,"target":10,"value":40713},{"source":4,"target":10,"value":39695},{"source":5,"target":10,"value":33888},{"source":6,"target":10,"value":43996},{"source":7,"target":10,"value":9334},{"source":8,"target":10,"value":4507},{"source":9,"target":10,"value":3445},{"source":10,"target":11,"value":428782},{"source":10,"target":12,"value":476489},{"source":10,"target":13,"value":301298},{"source":10,"target":14,"value":199904},{"source":10,"target":15,"value":168872},{"source":10,"target":16,"value":119126},{"source":10,"target":17,"value":48643},{"source":10,"target":18,"value":361515},{"source":12,"target":19,"value":89463},{"source":12,"target":20,"value":60036},{"source":12,"target":21,"value":15828},{"source":12,"target":22,"value":11440},{"source":12,"target":23,"value":4228},{"source":12,"target":24,"value":3894},{"source":12,"target":25,"value":1840},{"source":12,"target":26,"value":1745},{"source":12,"target":27,"value":1342},{"source":12,"target":28,"value":1304},{"source":12,"target":29,"value":1103},{"source":18,"target":30,"value":41532},{"source":18,"target":31,"value":34392},{"source":18,"target":32,"value":36365},{"source":18,"target":33,"value":56529},{"source":18,"target":34,"value":43035},{"source":18,"target":35,"value":47089},{"source":18,"target":36,"value":33291},{"source":18,"target":37,"value":19370},{"source":18,"target":38,"value":19657},{"source":18,"target":39,"value":16415},{"source":18,"target":40,"value":15631},{"source":18,"target":41,"value":12651},{"source":18,"target":42,"value":13830},{"source":18,"target":43,"value":12286},{"source":18,"target":44,"value":5665},{"source":18,"target":45,"value":1275},{"source":18,"target":46,"value":1430},{"source":10,"target":47,"value":48088}],"totalIncome":2031852,"totalExpense":2152717};

// D3 Sankey layout implementation (minimal, self-contained)
function sankeyLayout(graph, width, height, nodePadding, nodeWidth, nodePaddingL2 = nodePadding, nodePaddingL0 = nodePadding) {
  const { nodes, links } = graph;
  
  // Assign layers (support up to 4)
  const maxLayer = Math.max(...nodes.map(n => n.layer));
  const layers = Array.from({length: maxLayer + 1}, () => []);
  nodes.forEach((n, i) => { n.index = i; layers[n.layer].push(n); });

  // Sort layer 2 by amount desc; layer 3 by parent index then amount desc within group
  layers[2]?.sort((a, b) => b.amount - a.amount);
  layers[3]?.sort((a, b) => {
    const aPIdx = (links.find(l => l.target === a.index) || {}).source ?? -1;
    const bPIdx = (links.find(l => l.target === b.index) || {}).source ?? -1;
    return aPIdx !== bPIdx ? aPIdx - bPIdx : b.amount - a.amount;
  });

  // X positions - distribute evenly
  const layerX = layers.map((_, i) => (i / maxLayer) * (width - nodeWidth));
  nodes.forEach(n => { n.x0 = layerX[n.layer]; n.x1 = n.x0 + nodeWidth; });
  
  // Calculate Y positions per layer
  // Use global scale based on the largest layer total
  const maxTotal = Math.max(...layers.map(l => l.reduce((s, n) => s + (n.amount || 0), 0)));
  const padForLayer = (li) => li === 0 ? nodePaddingL0 : li === 2 ? nodePaddingL2 : nodePadding;
  const globalScale = (height - Math.max(...layers.map((l, li) => (l.length - 1) * padForLayer(li)))) / maxTotal;

  layers.forEach((layer, layerIdx) => {
    const pad = padForLayer(layerIdx);
    let y = 0;
    layer.forEach(n => {
      n.y0 = y;
      const h = Math.max(n.amount * globalScale, 2);
      n.y1 = y + h;
      y = n.y1 + pad;
    });
    
    // Center vertically
    const totalH = y - pad;
    if (layerIdx === maxLayer && maxLayer >= 3) {
      // Find all parent nodes in layer 2 that have outgoing links to layer 3
      const parentNodes = nodes.filter(n => n.layer === maxLayer - 1 &&
        links.some(l => l.source === n.index && nodes[l.target] && nodes[l.target].layer === maxLayer));
      if (parentNodes.length === 0) {
        const offset = (height - totalH) / 2;
        layer.forEach(n => { n.y0 += offset; n.y1 += offset; });
      } else if (parentNodes.length === 1) {
        const parentCenter = (parentNodes[0].y0 + parentNodes[0].y1) / 2;
        const offset = parentCenter - totalH / 2;
        layer.forEach(n => { n.y0 += offset; n.y1 += offset; });
      } else {
        // Multiple parents: position each group centered on its parent
        const parentMap = new Map();
        layer.forEach(n => {
          const parentLink = links.find(l => l.target === n.index && nodes[l.source] && nodes[l.source].layer === maxLayer - 1);
          const pIdx = parentLink ? parentLink.source : -1;
          if (!parentMap.has(pIdx)) parentMap.set(pIdx, []);
          parentMap.get(pIdx).push(n);
        });
        const sortedParents = [...parentMap.keys()]
          .filter(idx => idx >= 0)
          .sort((a, b) => nodes[a].y0 - nodes[b].y0);
        let prevGroupBottom = -Infinity;
        sortedParents.forEach(pIdx => {
          const parentNode = nodes[pIdx];
          const parentCenter = (parentNode.y0 + parentNode.y1) / 2;
          const grpNodes = parentMap.get(pIdx);
          const groupH = grpNodes.reduce((sum, n) => sum + (n.y1 - n.y0), 0) + (grpNodes.length - 1) * pad;
          let y = parentCenter - groupH / 2;
          // Prevent overlap with previous group (add extra gap between groups)
          if (y < prevGroupBottom + pad * 2) y = prevGroupBottom + pad * 2;
          grpNodes.forEach(n => {
            const h = n.y1 - n.y0;
            n.y0 = y;
            n.y1 = y + h;
            y = n.y1 + pad;
          });
          prevGroupBottom = grpNodes[grpNodes.length - 1].y1;
        });
      }
    } else {
      const offset = (height - totalH) / 2;
      layer.forEach(n => { n.y0 += offset; n.y1 += offset; });
    }
  });
  
  // Process links
  // For each node, track source/target link offsets
  nodes.forEach(n => {
    n._sourceOffset = 0;
    n._targetOffset = 0;
  });
  
  // Sort links by target y position for outgoing, source y for incoming
  const outLinks = links.filter(l => nodes[l.source].layer < nodes[l.target].layer);
  
  // Group by source
  const bySource = {};
  outLinks.forEach(l => {
    if (!bySource[l.source]) bySource[l.source] = [];
    bySource[l.source].push(l);
  });
  
  // Sort each group by target y0
  Object.values(bySource).forEach(group => {
    group.sort((a, b) => nodes[a.target].y0 - nodes[b.target].y0);
  });
  
  // Group by target
  const byTarget = {};
  outLinks.forEach(l => {
    if (!byTarget[l.target]) byTarget[l.target] = [];
    byTarget[l.target].push(l);
  });
  
  Object.values(byTarget).forEach(group => {
    group.sort((a, b) => nodes[a.source].y0 - nodes[b.source].y0);
  });
  
  // Assign link y positions
  const sourceOffsets = {};
  const targetOffsets = {};
  nodes.forEach((n, i) => { sourceOffsets[i] = n.y0; targetOffsets[i] = n.y0; });
  
  // Process by source
  Object.entries(bySource).forEach(([srcIdx, group]) => {
    const src = nodes[srcIdx];
    const srcHeight = src.y1 - src.y0;
    const totalVal = group.reduce((s, l) => s + l.value, 0);
    // If total outgoing value < node amount, links occupy only proportional part of the node
    const usableHeight = (src.amount && totalVal < src.amount)
      ? (totalVal / src.amount) * srcHeight
      : srcHeight;
    
    group.forEach(l => {
      const linkH = (l.value / totalVal) * usableHeight;
      l.sy0 = sourceOffsets[srcIdx];
      l.sy1 = l.sy0 + linkH;
      sourceOffsets[srcIdx] += linkH;
      l.width = linkH;
    });
  });
  
  Object.entries(byTarget).forEach(([tgtIdx, group]) => {
    const tgt = nodes[tgtIdx];
    const tgtHeight = tgt.y1 - tgt.y0;
    const totalVal = group.reduce((s, l) => s + l.value, 0);
    
    group.forEach(l => {
      const linkH = (l.value / totalVal) * tgtHeight;
      l.ty0 = targetOffsets[tgtIdx];
      l.ty1 = l.ty0 + linkH;
      targetOffsets[tgtIdx] += linkH;
    });
  });
  
  return { nodes, links: outLinks };
}

const COLORS = {
  income: ["#2ecc71","#27ae60","#1abc9c","#16a085","#3498db","#2980b9","#1dd1a1","#10ac84","#0abde3","#48dbfb"],
  budget: "#5f6c7b",
  expense: ["#e74c3c","#e67e22","#f39c12","#d35400","#c0392b","#f0932b","#eb4d4b","#e15f41","#ff6348","#ff7979","#FC427B","#ff6b6b","#ee5a24","#f6b93b","#e55039","#eb2f06","#fa983a","#e58e26","#EAB543","#f8c291","#6D214F","#B33771","#D6A2E8","#82589F","#78e08f"],
};

function getInitialLang() {
  try {
    const p = new URLSearchParams(window.location.search).get("lang");
    if (p === "en" || p === "ru") return p;
  } catch (_) {}
  return "ru";
}

const I18N = {
  ru: {
    title: "Движение средств: 16 окт 2025 — 16 мар 2026",
    income: "Доходы",
    expenses: "Расходы",
    balance: "Баланс",
    ops: "оп.",
    ofIncome: "доходов",
    ofExpenses: "расходов",
    ofTBankBudget: "бюджета Т-Банка",
    ofTotalIncome: "от всех доходов",
    ofTotalExpenses: "от всех расходов",
    holdCursor: "задержите курсор для полного списка…",
    diagram: "Диаграмма",
    list: "Список",
  },
  en: {
    title: "Cash Flow: Oct 16, 2025 — Mar 16, 2026",
    income: "Income",
    expenses: "Expenses",
    balance: "Balance",
    ops: "ops",
    ofIncome: "of income",
    ofExpenses: "of expenses",
    ofTBankBudget: "of T-Bank budget",
    ofTotalIncome: "of total income",
    ofTotalExpenses: "of total expenses",
    holdCursor: "hold cursor for full list…",
    diagram: "Diagram",
    list: "List",
  },
};

const NAME_EN = {
  // Layer 0 — income sources
  "Зарплата": "Salary",
  "Переводы от К.М.": "Transfers from K.M.",
  "Переводы от П.И.П.": "Transfers from P.I.P.",
  "Переводы от В.О.Д.": "Transfers from V.O.D.",
  "Переводы от С.Т.А.": "Transfers from S.T.A.",
  "Перевод с ВТБ": "Transfer from VTB",
  "Со вклада": "From deposit",
  "Прочие переводы": "Other transfers",
  "Возвраты": "Refunds",
  "Переводы от Н.Д.И.": "Transfers from N.D.I.",
  // Layer 1
  "Бюджет": "Budget",
  // Layer 2 — expense categories
  "Сын": "Son",
  "Т-Банк": "T-Bank",
  "Мелкие расходы": "Minor expenses",
  "Продукты": "Groceries",
  "Семья: Мария Серг.": "Family: Maria S.",
  "Семья: Надежда Вас.": "Family: Nadezhda V.",
  "Еда вне дома": "Eating out",
  "Семья: Светлана Ник.": "Family: Svetlana N.",
  "Образование": "Education",
  "Здоровье и красота": "Health & beauty",
  "Прочие расходы": "Other expenses",
  "Дом и питомцы": "Home & pets",
  "Отдых и развлечения": "Leisure & entertain.",
  "Мероприятия": "Events",
  "ЖКХ": "Utilities",
  "Покупки онлайн": "Online shopping",
  "Связь и интернет": "Phone & internet",
  "Подписки и сервисы": "Subscriptions",
  "Наличные": "Cash",
  "Одежда": "Clothing",
  "Транспорт": "Transport",
  "Хостинг и IT": "Hosting & IT",
  "Налоги": "Taxes",
  "Благотворительность": "Charity",
  "Страховка": "Insurance",
  // Layer 3 — T-Bank subcategories
  "Инвестиции": "Investments",
  "Внутр. переводы Т": "Internal transf. T",
  "Продукты (Т)": "Groceries (T)",
  "Питомцы (Т)": "Pets (T)",
  "Здоровье (Т)": "Health (T)",
  "Инвесткопилка": "Invest. savings",
  "Еда вне дома (Т)": "Eating out (T)",
  "Благотворит. (Т)": "Charity (T)",
  "Подписка T-Bank": "T-Bank subscription",
  "Покупки онлайн (Т)": "Online shopping (T)",
  "Связь МТС (Т)": "MTS mobile (T)",
};

function FlagRU() {
  return (
    <svg width="28" height="20" viewBox="0 0 28 20" xmlns="http://www.w3.org/2000/svg">
      <rect width="28" height="20" rx="2" fill="#fff"/>
      <rect y="6.67" width="28" height="6.66" fill="#0039A6"/>
      <rect y="13.33" width="28" height="6.67" fill="#D52B1E"/>
    </svg>
  );
}

function FlagEN() {
  return (
    <svg width="28" height="20" viewBox="0 0 28 20" xmlns="http://www.w3.org/2000/svg">
      <rect width="28" height="20" rx="2" fill="#012169"/>
      <path d="M0,0 L28,20 M28,0 L0,20" stroke="#fff" strokeWidth="4"/>
      <path d="M0,0 L28,20 M28,0 L0,20" stroke="#C8102E" strokeWidth="2.5"/>
      <path d="M14,0 V20 M0,10 H28" stroke="#fff" strokeWidth="6"/>
      <path d="M14,0 V20 M0,10 H28" stroke="#C8102E" strokeWidth="3.5"/>
    </svg>
  );
}

function IconMail() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="4" width="16" height="12" rx="2" stroke="#888" strokeWidth="1.5"/>
      <path d="M2 6l8 5 8-5" stroke="#888" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

const MIN_SCALE = 1;
const MAX_SCALE = 5;

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function useZoomPan(containerRef, enabled) {
  const [zoom, setZoom] = useState({ scale: 1, x: 0, y: 0 });
  const [animating, setAnimating] = useState(false);
  const state = useRef({ scale: 1, x: 0, y: 0 });
  const lastTap = useRef(0);
  const pinchRef = useRef(null);   // { dist, cx, cy, x0, y0, scale0 }
  const isPinching = useRef(false);

  const commit = (s) => {
    state.current = s;
    setZoom({ ...s });
  };

  const panLimits = useCallback((scale, containerW, containerH) => {
    const ex = Math.max(0, (scale - 1) * containerW / 2);
    const ey = Math.max(0, (scale - 1) * containerH / 2);
    return { ex, ey };
  }, []);

  const animateTo = useCallback((target, duration = 280) => {
    const start = { ...state.current };
    const t0 = performance.now();
    setAnimating(true);
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const e = 1 - Math.pow(1 - p, 3); // ease-out cubic
      const next = {
        scale: start.scale + (target.scale - start.scale) * e,
        x: start.x + (target.x - start.x) * e,
        y: start.y + (target.y - start.y) * e,
      };
      state.current = next;
      setZoom({ ...next });
      if (p < 1) requestAnimationFrame(tick);
      else setAnimating(false);
    };
    requestAnimationFrame(tick);
  }, []);

  const zoomTo = useCallback((newScale, originX, originY) => {
    const el = containerRef.current;
    if (!el) return;
    const { width: cw, height: ch } = el.getBoundingClientRect();
    const s0 = state.current.scale;
    const x0 = state.current.x;
    const y0 = state.current.y;
    const s1 = clamp(newScale, MIN_SCALE, MAX_SCALE);
    // Keep origin point fixed under fingers/cursor
    const cx = originX ?? cw / 2;
    const cy = originY ?? ch / 2;
    let nx = cx - (cx - x0) * (s1 / s0);
    let ny = cy - (cy - y0) * (s1 / s0);
    if (s1 === 1) { nx = 0; ny = 0; }
    else {
      const { ex, ey } = panLimits(s1, cw, ch);
      nx = clamp(nx, -ex, ex);
      ny = clamp(ny, -ey, ey);
    }
    return { scale: s1, x: nx, y: ny };
  }, [containerRef, panLimits]);

  useEffect(() => {
    if (!enabled) return;
    const el = containerRef.current;
    if (!el) return;

    const getDist = (t) => {
      const dx = t[0].clientX - t[1].clientX;
      const dy = t[0].clientY - t[1].clientY;
      return Math.hypot(dx, dy);
    };
    const getMid = (t) => ({
      x: (t[0].clientX + t[1].clientX) / 2,
      y: (t[0].clientY + t[1].clientY) / 2,
    });

    const onTouchStart = (e) => {
      if (e.touches.length === 2) {
        isPinching.current = true;
        const rect = el.getBoundingClientRect();
        const mid = getMid(e.touches);
        pinchRef.current = {
          dist: getDist(e.touches),
          cx: mid.x - rect.left,
          cy: mid.y - rect.top,
          x0: state.current.x,
          y0: state.current.y,
          scale0: state.current.scale,
        };
        e.preventDefault();
      } else if (e.touches.length === 1) {
        isPinching.current = false;
        pinchRef.current = null;
        // double-tap
        const now = Date.now();
        if (now - lastTap.current < 300) {
          e.preventDefault();
          const rect = el.getBoundingClientRect();
          const tx = e.touches[0].clientX - rect.left;
          const ty = e.touches[0].clientY - rect.top;
          const target = state.current.scale > 1
            ? { scale: 1, x: 0, y: 0 }
            : zoomTo(2.5, tx, ty);
          if (target) animateTo(target);
        }
        lastTap.current = now;
        // pan start
        pinchRef.current = {
          dist: null,
          cx: e.touches[0].clientX,
          cy: e.touches[0].clientY,
          x0: state.current.x,
          y0: state.current.y,
          scale0: state.current.scale,
        };
      }
    };

    const onTouchMove = (e) => {
      if (e.touches.length === 2 && pinchRef.current?.dist != null) {
        e.preventDefault();
        const rect = el.getBoundingClientRect();
        const newDist = getDist(e.touches);
        const mid = getMid(e.touches);
        const { dist, cx, cy, x0, y0, scale0 } = pinchRef.current;
        const newScale = clamp(scale0 * (newDist / dist), MIN_SCALE, MAX_SCALE);
        const { width: cw, height: ch } = rect;
        let nx = cx - (cx - x0) * (newScale / scale0) + (mid.x - rect.left - cx);
        let ny = cy - (cy - y0) * (newScale / scale0) + (mid.y - rect.top - cy);
        if (newScale === 1) { nx = 0; ny = 0; }
        else {
          const { ex, ey } = panLimits(newScale, cw, ch);
          nx = clamp(nx, -ex, ex);
          ny = clamp(ny, -ey, ey);
        }
        commit({ scale: newScale, x: nx, y: ny });
      } else if (e.touches.length === 1 && pinchRef.current && state.current.scale > 1) {
        e.preventDefault();
        const { cx, cy, x0, y0 } = pinchRef.current;
        const el2 = containerRef.current;
        const { width: cw, height: ch } = el2.getBoundingClientRect();
        const dx = e.touches[0].clientX - cx;
        const dy = e.touches[0].clientY - cy;
        const { ex, ey } = panLimits(state.current.scale, cw, ch);
        commit({
          scale: state.current.scale,
          x: clamp(x0 + dx, -ex, ex),
          y: clamp(y0 + dy, -ey, ey),
        });
      }
    };

    const onTouchEnd = (e) => {
      if (e.touches.length < 2) isPinching.current = false;
      if (e.touches.length === 0) pinchRef.current = null;
    };

    const onWheel = (e) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
      const next = zoomTo(state.current.scale * factor, e.clientX - rect.left, e.clientY - rect.top);
      if (next) commit(next);
    };

    el.addEventListener("touchstart", onTouchStart, { passive: false });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("wheel", onWheel);
    };
  }, [enabled, containerRef, panLimits, zoomTo, animateTo]);

  return { zoom, animating, animateTo, zoomTo, commit, isPinching };
}

function useBreakpoint() {
  const get = () => {
    const w = window.innerWidth;
    if (w < 480) return "xs";
    if (w < 768) return "sm";
    if (w < 1024) return "md";
    return "lg";
  };
  const [bp, setBp] = useState(get);
  useEffect(() => {
    const h = () => setBp(get());
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);
  return bp;
}

const RESPONSIVE = {
  xs: { margin: { top: 16, right: 84, bottom: 16, left: 72 }, nodeWidth: 8,  nodePadding: 3, nodePaddingL0:  8, nodePaddingL2:  8, labelMax: 8,  labelMin: 7,  maxChars: 10, pad: "16px" },
  sm: { margin: { top: 28, right: 112, bottom: 28, left: 92 }, nodeWidth: 10, nodePadding: 3, nodePaddingL0: 10, nodePaddingL2: 10, labelMax: 9,  labelMin: 8,  maxChars: 14, pad: "16px" },
  md: { margin: { top: 0, right: 170, bottom: 40, left: 145 }, nodeWidth: 14, nodePadding: 4, nodePaddingL0: 16, nodePaddingL2: 16, labelMax: 10, labelMin: 9,  maxChars: null, pad: "24px" },
  lg: { margin: { top: 0, right: 210, bottom: 40, left: 180 }, nodeWidth: 18, nodePadding: 4, nodePaddingL0: 16, nodePaddingL2: 16, labelMax: 11, labelMin: 9,  maxChars: null, pad: "32px" },
};

function BottomSheet({ data, onClose, t }) {
  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)",
          zIndex: 200, touchAction: "none",
        }}
      />
      <div style={{
        position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 201,
        background: "#1a1d27",
        borderRadius: "16px 16px 0 0",
        boxShadow: "0 -4px 32px rgba(0,0,0,0.6)",
        animation: "slideUp 0.28s cubic-bezier(0.32,0.72,0,1)",
        maxHeight: "72vh",
        display: "flex", flexDirection: "column",
        fontFamily: "'JetBrains Mono', 'SF Mono', monospace",
      }}>
        <div style={{
          padding: "10px 16px 12px",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          flexShrink: 0,
        }}>
          <div style={{ width: 36, height: 4, background: "#444", borderRadius: 2, margin: "0 auto 12px" }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: "#fff", lineHeight: 1.3 }}>{data.title}</div>
            <button
              onClick={onClose}
              style={{
                background: "rgba(255,255,255,0.08)", border: "none", color: "#aaa",
                cursor: "pointer", borderRadius: 4, width: 24, height: 24,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 13, flexShrink: 0, padding: 0,
              }}
            >✕</button>
          </div>
          <div style={{ fontSize: 17, fontWeight: 600, color: data.color, marginTop: 6, display: "flex", alignItems: "center", flexWrap: "wrap", gap: 4 }}>
            {data.amount}
            {data.pctLabel && (
              <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 500, background: "rgba(255,255,255,0.08)", color: "#aaa" }}>
                {data.pctLabel}
              </span>
            )}
            {data.count && (
              <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 500, background: "rgba(255,255,255,0.06)", color: "#888" }}>
                {data.count + "\u00A0" + t.ops}
              </span>
            )}
          </div>
        </div>
        {data.details && data.details.length > 0 && (
          <div style={{
            overflowY: "auto", padding: "10px 16px 28px",
            fontSize: 11, lineHeight: 1.7, color: "#a0a0a0",
            WebkitOverflowScrolling: "touch",
          }}>
            {data.details.map((d, i) => <div key={i}>{d}</div>)}
          </div>
        )}
      </div>
    </>
  );
}

function CardView({ nodes, lang, t, onTap, pct }) {
  const nn = (name) => lang === "en" ? (NAME_EN[name] || name) : name;

  const incomeNodes = nodes.filter(n => n.layer === 0).sort((a, b) => b.amount - a.amount);
  const expenseNodes = nodes.filter(n => n.layer === 2 && n.name !== "Т-Банк" && n.name !== "Мелкие расходы").sort((a, b) => b.amount - a.amount);
  const tBankIdx = SANKEY_DATA.nodes.findIndex(n => n.name === "Т-Банк");
  const minorIdx = SANKEY_DATA.nodes.findIndex(n => n.name === "Мелкие расходы");
  const tbankNodes = nodes.filter(n => n.layer === 3 && SANKEY_DATA.links.some(l => l.source === tBankIdx && l.target === SANKEY_DATA.nodes.findIndex(x => x.name === n.name && x.layer === 3))).sort((a, b) => b.amount - a.amount);
  const minorNodes = nodes.filter(n => n.layer === 3 && SANKEY_DATA.links.some(l => l.source === minorIdx && l.target === SANKEY_DATA.nodes.findIndex(x => x.name === n.name && x.layer === 3))).sort((a, b) => b.amount - a.amount);
  const tbankNode = nodes.find(n => n.name === "Т-Банк");
  const minorNode = nodes.find(n => n.name === "Мелкие расходы");

  const totalIncome = SANKEY_DATA.totalIncome;
  const totalExpense = SANKEY_DATA.totalExpense;
  const tbankTotal = tbankNode ? tbankNode.amount : 1;
  const minorTotal = minorNode ? minorNode.amount : 1;

  const sections = [
    { label: t.income, color: "#2ecc71", nodes: incomeNodes, total: totalIncome, accent: "#1a3a2a" },
    { label: t.expenses, color: "#e74c3c", nodes: expenseNodes, total: totalExpense, accent: "#3a1a1a" },
    { label: nn("Т-Банк"), color: "#ffcc00", nodes: tbankNodes, total: tbankTotal, accent: "#2e2a12" },
    { label: nn("Мелкие расходы"), color: "#C74D39", nodes: minorNodes, total: minorTotal, accent: "#2e1410" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, paddingBottom: 80 }}>
      {sections.map(({ label, color, nodes: sNodes, total, accent }) => (
        <div key={label}>
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "baseline",
            marginBottom: 8,
          }}>
            <span style={{ fontSize: 13, fontWeight: 600, color }}>{label}</span>
            <span style={{ fontSize: 11, color: "#666" }}>
              {formatRub(total)}
            </span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {sNodes.map((n) => {
              const share = total > 0 ? n.amount / total : 0;
              return (
                <div
                  key={n.name}
                  onClick={() => onTap(n, color)}
                  style={{
                    background: "rgba(255,255,255,0.04)", borderRadius: 10,
                    padding: "10px 12px", cursor: "pointer",
                    borderLeft: `3px solid ${color}`,
                    display: "flex", flexDirection: "column", gap: 6,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 12, color: "#ddd", fontWeight: 500 }}>{nn(n.name)}</span>
                    <span style={{ fontSize: 12, color, fontWeight: 600 }}>
                      {formatRub(n.amount)}
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ flex: 1, height: 3, background: "rgba(255,255,255,0.08)", borderRadius: 2 }}>
                      <div style={{ width: `${Math.min(share * 100, 100)}%`, height: "100%", background: color, borderRadius: 2, opacity: 0.7 }} />
                    </div>
                    <span style={{ fontSize: 10, color: "#666", flexShrink: 0 }}>
                      {(share * 100).toFixed(1) + "\u00A0%"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function formatRub(v) {
  return Math.round(v).toLocaleString("ru-RU").replace(/\s/g, "\u00A0") + "\u00A0₽";
}

export default function SankeyBudget() {
  const svgRef = useRef(null);
  const tooltipRef = useRef(null);
  const [dims, setDims] = useState({ w: 1200, h: 900 });
  const [tooltip, setTooltip] = useState(null);
  const [hoveredLink, setHoveredLink] = useState(null);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [lang, setLang] = useState(getInitialLang);
  const hoverTimerRef = useRef(null);
  const bp = useBreakpoint();
  // isMobile определяется по dims.w — надёжно в DevTools Chrome device toolbar
  const isMobile = dims.w < 768;
  const cfg = RESPONSIVE[bp];
  // Ref keeps event-handler closures always in sync with latest isMobile
  const isMobileRef = useRef(isMobile);
  isMobileRef.current = isMobile;

  const zoomWrapRef = useRef(null);
  const { zoom, animating, animateTo, zoomTo, commit, isPinching } = useZoomPan(zoomWrapRef, isMobile);
  const [showHint, setShowHint] = useState(false);
  const [view, setView] = useState("diagram"); // "diagram" | "list"

  const setLangAndUrl = (l) => {
    setLang(l);
    const url = new URL(window.location.href);
    url.searchParams.set("lang", l);
    history.replaceState(null, "", url.toString());
  };

  const t = I18N[lang];
  const nn = (name) => lang === "en" ? (NAME_EN[name] || name) : name;
  const labelName = (name) => {
    const s = nn(name);
    if (!cfg.maxChars || s.length <= cfg.maxChars) return s;
    return s.slice(0, cfg.maxChars - 1) + "…";
  };
  const containerRef = useRef(null);

  useEffect(() => {
    if (isMobile) {
      setShowHint(true);
      const id = setTimeout(() => setShowHint(false), 4000);
      return () => clearTimeout(id);
    }
  }, [isMobile]);

  useEffect(() => {
    const handleResize = () => {
      const vw = window.innerWidth;
      const w = vw < 768
        ? vw - 32          // мобилка: 16px padding с каждой стороны
        : Math.min(vw - 64, 1400);
      const h = vw < 768
        ? Math.max(480, Math.min(window.innerHeight - 60, 700))
        : Math.max(700, Math.min(window.innerHeight - 120, 1000));
      setDims({ w, h });
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const margin = cfg.margin;
  const innerW = dims.w - margin.left - margin.right;
  const innerH = dims.h - margin.top - margin.bottom;

  const layout = sankeyLayout(
    JSON.parse(JSON.stringify(SANKEY_DATA)),
    innerW,
    innerH,
    cfg.nodePadding,
    cfg.nodeWidth,
    cfg.nodePaddingL2,
    cfg.nodePaddingL0
  );

  const linkPath = useCallback((l) => {
    const sx = layout.nodes[l.source].x1;
    const tx = layout.nodes[l.target].x0;
    const curvature = 0.5;
    const xi = d3.interpolateNumber(sx, tx);
    const x2 = xi(curvature);
    const x3 = xi(1 - curvature);
    
    const sy = (l.sy0 + l.sy1) / 2;
    const ty = (l.ty0 + l.ty1) / 2;
    const sw = l.sy1 - l.sy0;
    const tw = l.ty1 - l.ty0;
    
    return `M${sx},${l.sy0}
            C${x2},${l.sy0} ${x3},${l.ty0} ${tx},${l.ty0}
            L${tx},${l.ty1}
            C${x3},${l.ty1} ${x2},${l.sy1} ${sx},${l.sy1}
            Z`;
  }, [layout]);

  const TBANK_COLORS = ["#ffcc00","#e6b800","#cca300","#b38f00","#997a00","#806600","#665200","#f5d633","#e0c220","#ccad1a","#f0e040","#d4c926"];
  const MINOR_COLORS = ["#C74D39","#B5442F","#A33B28","#923322","#7F2B1C","#D4614E","#BF5843","#AA4F3B","#954633","#804030","#E07060","#CB6455","#B85A4C","#A35040","#8F4636","#D96B56","#C45F4C","#AF5442"];

  const getNodeColor = (node, i) => {
    if (node.layer === 0) return COLORS.income[i % COLORS.income.length];
    if (node.layer === 1) return COLORS.budget;
    if (node.layer === 3) {
      const l3Nodes = layout.nodes.filter(n => n.layer === 3);
      const l3Idx = l3Nodes.indexOf(node);
      // Check parent via links
      const parentLink = SANKEY_DATA.links.find(l => l.target === i);
      const parentIdx = parentLink ? parentLink.source : -1;
      const tBankIdx = SANKEY_DATA.nodes.findIndex(n => n.name === "Т-Банк");
      if (parentIdx === tBankIdx) {
        return TBANK_COLORS[l3Idx % TBANK_COLORS.length];
      }
      const minorOffset = SANKEY_DATA.links.filter(l => l.source === tBankIdx).length;
      return MINOR_COLORS[(l3Idx - minorOffset) % MINOR_COLORS.length];
    }
    // Layer 2
    if (node.name === "Т-Банк") return "#ffcc00";
    if (node.name === "Мелкие расходы") return "#C74D39";
    const expIdx = i - layout.nodes.filter(n => n.layer <= 1).length;
    return COLORS.expense[expIdx % COLORS.expense.length];
  };

  const getLinkColor = (link) => {
    const srcNode = layout.nodes[link.source];
    if (srcNode.layer === 0) {
      const incomeNodes = layout.nodes.filter(n => n.layer === 0);
      const idx = incomeNodes.indexOf(srcNode);
      return COLORS.income[idx % COLORS.income.length];
    }
    if (srcNode.layer === 2 && layout.nodes[link.target].layer === 3) {
      const tgtNode = layout.nodes[link.target];
      const l3Nodes = layout.nodes.filter(n => n.layer === 3);
      const l3Idx = l3Nodes.indexOf(tgtNode);
      if (srcNode.name === "Т-Банк") {
        return TBANK_COLORS[l3Idx % TBANK_COLORS.length];
      }
      // Мелкие расходы children
      const tBankChildCount = SANKEY_DATA.links.filter(l => {
        const tBankIdx = SANKEY_DATA.nodes.findIndex(n => n.name === "Т-Банк");
        return l.source === tBankIdx;
      }).length;
      return MINOR_COLORS[(l3Idx - tBankChildCount) % MINOR_COLORS.length];
    }
    const tgtNode = layout.nodes[link.target];
    const expNodes = layout.nodes.filter(n => n.layer === 2);
    const idx = expNodes.indexOf(tgtNode);
    return COLORS.expense[idx % COLORS.expense.length];
  };

  const handleMouseMove = (e) => {
    if (isMobileRef.current) return;
    if (tooltip && !pinned) {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      setTooltip(prev => prev ? { ...prev, x: e.clientX - rect.left, y: e.clientY - rect.top } : null);
    }
  };

  const showTooltip = (e, content) => {
    if (isMobileRef.current || pinned) return;
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    setExpanded(false);
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    if (content.allDetails && content.totalCount && content.totalCount <= 20) {
      hoverTimerRef.current = setTimeout(() => setExpanded(true), 3000);
    }
    setTooltip({ ...content, x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const hideTooltip = () => {
    if (isMobileRef.current || pinned) return;
    setTooltip(null);
    setHoveredLink(null);
    setHoveredNode(null);
    setExpanded(false);
    if (hoverTimerRef.current) { clearTimeout(hoverTimerRef.current); hoverTimerRef.current = null; }
  };

  const showSheet = (content) => {
    setExpanded(false);
    if (hoverTimerRef.current) { clearTimeout(hoverTimerRef.current); hoverTimerRef.current = null; }
    setTooltip(content);
    setPinned(true);
  };

  const pinTooltip = (e) => {
    e.stopPropagation();
    if (pinned) {
      dismissTooltip();
      return;
    }
    if (tooltip) {
      setPinned(true);
      // Also trigger expand immediately when pinning if eligible
      if (tooltip.allDetails && tooltip.totalCount && tooltip.totalCount <= 20) {
        setExpanded(true);
      }
      if (hoverTimerRef.current) { clearTimeout(hoverTimerRef.current); hoverTimerRef.current = null; }
    }
  };

  const dismissTooltip = () => {
    setTooltip(null);
    setPinned(false);
    setHoveredLink(null);
    setHoveredNode(null);
    setExpanded(false);
    if (hoverTimerRef.current) { clearTimeout(hoverTimerRef.current); hoverTimerRef.current = null; }
  };

  const pct = (v, total) => ((v / total) * 100).toFixed(1) + "\u00A0%";

  const zoomBtnStyle = {
    width: 36, height: 36, borderRadius: 8,
    background: "rgba(30,33,45,0.92)", border: "1px solid rgba(255,255,255,0.12)",
    color: "#ccc", fontSize: 18, cursor: "pointer",
    display: "flex", alignItems: "center", justifyContent: "center",
    boxShadow: "0 2px 8px rgba(0,0,0,0.4)", padding: 0, lineHeight: 1,
  };

  return (
    <div ref={containerRef} style={{
      background: "#0f1117",
      height: "100dvh",
      fontFamily: "'JetBrains Mono', 'SF Mono', 'Fira Code', monospace",
      color: "#e0e0e0",
      display: "flex",
      flexDirection: "column",
      position: "relative",
    }} onMouseMove={handleMouseMove} onClick={(e) => {
      // Click outside tooltip dismisses pinned tooltip
      if (pinned) dismissTooltip();
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600&display=swap');
        * { box-sizing: border-box; }
        html, body { overflow-x: hidden; max-width: 100%; margin: 0; padding: 0; }
        .sankey-link { transition: opacity 0.2s; }
        .sankey-node-rect { transition: opacity 0.2s; }
        .tooltip-container {
          position: absolute;
          pointer-events: none;
          z-index: 100;
          background: rgba(15, 17, 23, 0.96);
          border: 1px solid rgba(255,255,255,0.15);
          border-radius: 8px;
          padding: 12px 14px;
          max-width: 420px;
          backdrop-filter: blur(12px);
          box-shadow: 0 8px 32px rgba(0,0,0,0.5);
        }
        .tooltip-title {
          font-size: 13px;
          font-weight: 600;
          margin-bottom: 6px;
          color: #fff;
        }
        .tooltip-amount {
          font-size: 16px;
          font-weight: 600;
          margin-bottom: 8px;
        }
        .tooltip-details {
          font-size: 11px;
          line-height: 1.6;
          color: #a0a0a0;
          max-height: 220px;
          overflow-y: auto;
          overflow-x: auto;
          padding-right: 8px;
          white-space: nowrap;
        }
        .tooltip-details::-webkit-scrollbar { width: 4px; }
        .tooltip-details::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }
        .stat-badge {
          display: inline-block;
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 500;
          margin-left: 6px;
        }
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to   { transform: translateY(0); }
        }
        @keyframes fadeInOut {
          0%   { opacity: 0; }
          15%  { opacity: 1; }
          75%  { opacity: 1; }
          100% { opacity: 0; }
        }
      `}</style>
      
      <div style={{
        display: "flex", alignItems: "flex-start", justifyContent: "space-between",
        flexShrink: 0,
        padding: cfg.pad,
        paddingBottom: 24,
        background: "#0f1117",
      }}>
        <div>
          {isMobile ? (
            <>
              <h1 style={{ fontSize: 14, fontWeight: 600, color: "#fff", margin: 0, letterSpacing: "0.3px" }}>
                {t.title.split(": ")[0]}
              </h1>
              <div style={{ fontSize: 11, color: "#666", marginTop: 2 }}>
                {t.title.split(": ")[1]}
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 6 }}>
                {[
                  { label: t.income,   amount: SANKEY_DATA.totalIncome, color: "#2ecc71" },
                  { label: t.expenses, amount: SANKEY_DATA.totalExpense, color: "#e74c3c" },
                  { label: t.balance,  amount: SANKEY_DATA.totalIncome - SANKEY_DATA.totalExpense, color: "#f39c12" },
                ].map(({ label, amount, color }) => (
                  <div key={label} style={{ display: "flex", flexDirection: "column", gap: 1 }}>
                    <span style={{ fontSize: 10, color }}>{label}</span>
                    <span style={{ fontSize: 11, color, fontWeight: 600 }}>{formatRub(amount)}</span>
                  </div>
                ))}
              </div>
              <div style={{
                display: "inline-flex", marginTop: 10,
                background: "rgba(255,255,255,0.06)", borderRadius: 8,
                padding: 3, gap: 2,
              }}>
                {["diagram", "list"].map((v) => (
                  <button key={v} onClick={() => setView(v)} style={{
                    padding: "5px 14px", borderRadius: 6, border: "none", cursor: "pointer",
                    fontSize: 12, fontFamily: "inherit", fontWeight: 500,
                    background: view === v ? "rgba(255,255,255,0.14)" : "transparent",
                    color: view === v ? "#fff" : "#888",
                    transition: "background 0.15s, color 0.15s",
                  }}>{v === "diagram" ? t.diagram : t.list}</button>
                ))}
              </div>
            </>
          ) : (
            <>
              <h1 style={{ fontSize: 20, fontWeight: 600, color: "#fff", margin: 0, letterSpacing: "0.5px" }}>
                {t.title}
              </h1>
              <div style={{ fontSize: 13, color: "#888", marginTop: 4 }}>
                <span style={{ color: "#2ecc71" }}>● {t.income} {formatRub(SANKEY_DATA.totalIncome)}</span>
                <span style={{ margin: "0 16px", color: "#555" }}>│</span>
                <span style={{ color: "#e74c3c" }}>● {t.expenses} {formatRub(SANKEY_DATA.totalExpense)}</span>
                <span style={{ margin: "0 16px", color: "#555" }}>│</span>
                <span style={{ color: "#f39c12" }}>● {t.balance} {formatRub(SANKEY_DATA.totalIncome - SANKEY_DATA.totalExpense)}</span>
              </div>
            </>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginLeft: 16, flexShrink: 0 }}>
          <span
            onClick={() => setLangAndUrl("ru")}
            style={{ color: lang === "ru" ? "#fff" : "#555", cursor: "pointer", fontSize: 13, fontWeight: 500 }}
          >RUS</span>
          <span style={{ color: "#333", fontSize: 13 }}>/</span>
          <span
            onClick={() => setLangAndUrl("en")}
            style={{ color: lang === "en" ? "#fff" : "#555", cursor: "pointer", fontSize: 13, fontWeight: 500 }}
          >ENG</span>
          <a
            href="mailto:tuvitaliy@gmail.com"
            title="tuvitaliy@gmail.com"
            style={{ color: "#555", lineHeight: 0, marginLeft: 4 }}
          >
            <IconMail />
          </a>
        </div>
      </div>

      <div style={{
        flex: 1,
        overflowY: "auto",
        overflowX: "hidden",
        WebkitOverflowScrolling: "touch",
        padding: `0 ${cfg.pad} ${cfg.pad}`,
      }}>

      {isMobile && view === "list" && (
        <CardView
          nodes={layout.nodes}
          lang={lang}
          t={t}
          pct={pct}
          onTap={(n, color) => {
            showSheet({
              title: nn(n.name),
              amount: formatRub(n.amount),
              color,
              details: n.details || [],
              totalCount: n.count || 0,
              pctLabel: n.layer === 0
                ? pct(n.amount, SANKEY_DATA.totalIncome) + "\u00A0" + t.ofIncome
                : n.layer === 2
                ? pct(n.amount, SANKEY_DATA.totalExpense) + "\u00A0" + t.ofExpenses
                : n.layer === 3
                ? (() => {
                    const nIdx = SANKEY_DATA.nodes.findIndex(x => x.name === n.name && x.layer === 3);
                    const parentLink = SANKEY_DATA.links.find(l => l.target === nIdx);
                    const parentNode = parentLink ? SANKEY_DATA.nodes[parentLink.source] : null;
                    if (parentNode && parentNode.name === "Мелкие расходы") {
                      return pct(n.amount, parentNode.amount) + "\u00A0" + (lang === "en" ? "of Minor exp." : "Мелких расходов");
                    }
                    return pct(n.amount, SANKEY_DATA.nodes?.find(x => x.name === "Т-Банк")?.amount || 476489) + "\u00A0" + t.ofTBankBudget;
                  })()
                : null,
              count: n.count,
            });
          }}
        />
      )}

      <div
        ref={zoomWrapRef}
        style={{
          overflowX: "auto",
          WebkitOverflowScrolling: "touch",
          touchAction: isMobile ? (zoom.scale > 1 ? "none" : "pan-y") : undefined,
          userSelect: "none",
          cursor: isMobile && zoom.scale > 1 ? "grab" : "default",
          margin: isMobile ? undefined : "0 auto",
          display: isMobile && view === "list" ? "none" : undefined,
        }}
      >
      <div style={{
        width: dims.w,
        height: dims.h,
        transform: `translate(${zoom.x}px,${zoom.y}px) scale(${zoom.scale})`,
        transformOrigin: "center center",
        transition: animating ? "none" : undefined,
        willChange: "transform",
      }}>
      <svg
        ref={svgRef}
        width={dims.w}
        height={dims.h}
        style={{ display: "block" }}
      >
        <defs>
          {layout.links.map((l, i) => {
            const color = getLinkColor(l);
            return (
              <linearGradient key={`lg-${i}`} id={`lg-${i}`} x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stopColor={color} stopOpacity={0.4} />
                <stop offset="100%" stopColor={color} stopOpacity={0.25} />
              </linearGradient>
            );
          })}
        </defs>

        <g transform={`translate(${margin.left},${margin.top})`}>
          {/* Chain highlight sets */}
          {(() => {
            if (hoveredNode !== null) {
              const hn = layout.nodes[hoveredNode];
              if (hn && hn.layer === 3) {
                const chainNodes = new Set([hoveredNode]);
                const chainLinks = new Set();
                layout.links.forEach((l2, li2) => {
                  if (l2.target === hoveredNode) {
                    chainNodes.add(l2.source);
                    chainLinks.add(li2);
                    layout.links.forEach((l3, li3) => {
                      if (l3.target === l2.source) {
                        chainNodes.add(l3.source);
                        chainLinks.add(li3);
                      }
                    });
                  }
                });
                // Store on window for use below (same render pass)
                window.__sankeyChain = { nodes: chainNodes, links: chainLinks };
              } else {
                window.__sankeyChain = null;
              }
            } else {
              window.__sankeyChain = null;
            }
            return null;
          })()}
          {/* Links */}
          {layout.links.map((l, i) => {
            const chain = window.__sankeyChain;
            return (
            <path
              key={`link-${i}`}
              className="sankey-link"
              d={linkPath(l)}
              fill={`url(#lg-${i})`}
              stroke="none"
              opacity={
                hoveredNode !== null
                  ? chain
                    ? (chain.links.has(i) ? 0.8 : 0.05)
                    : (l.source === hoveredNode || l.target === hoveredNode ? 0.8 : 0.05)
                  : hoveredLink === i ? 0.85 : 0.5
              }
              style={{ cursor: "pointer" }}
              onClick={pinTooltip}
              onMouseEnter={(e) => {
                setHoveredLink(i);
                const src = layout.nodes[l.source];
                const tgt = layout.nodes[l.target];
                showTooltip(e, {
                  title: `${nn(src.name)} → ${nn(tgt.name)}`,
                  amount: formatRub(l.value),
                  color: getLinkColor(l),
                  details: src.layer === 0
                    ? [`${pct(l.value, SANKEY_DATA.totalIncome)} ${t.ofTotalIncome}`]
                    : [`${pct(l.value, SANKEY_DATA.totalExpense)} ${t.ofTotalExpenses}`],
                });
              }}
              onMouseLeave={hideTooltip}
              onTouchStart={(e) => {
                if (!isMobileRef.current || isPinching.current) return;
                e.preventDefault();
                const src = layout.nodes[l.source];
                const tgt = layout.nodes[l.target];
                showSheet({
                  title: `${nn(src.name)} → ${nn(tgt.name)}`,
                  amount: formatRub(l.value),
                  color: getLinkColor(l),
                  details: src.layer === 0
                    ? [`${pct(l.value, SANKEY_DATA.totalIncome)} ${t.ofTotalIncome}`]
                    : [`${pct(l.value, SANKEY_DATA.totalExpense)} ${t.ofTotalExpenses}`],
                });
              }}
            />
            );
          })}

          {/* Nodes */}
          {layout.nodes.map((n, i) => {
            const color = getNodeColor(n, i);
            const h = n.y1 - n.y0;
            const chain = window.__sankeyChain;
            return (
              <g key={`node-${i}`}>
                <rect
                  className="sankey-node-rect"
                  x={n.x0}
                  y={n.y0}
                  width={n.x1 - n.x0}
                  height={h}
                  fill={color}
                  rx={3}
                  opacity={
                    hoveredNode !== null
                      ? chain
                        ? (chain.nodes.has(i) ? 1 : 0.15)
                        : (hoveredNode === i ? 1 : 0.25)
                      : 0.9
                  }
                  style={{ cursor: "pointer" }}
                  onClick={pinTooltip}
                  onMouseEnter={(e) => {
                    setHoveredNode(i);
                    showTooltip(e, {
                      title: nn(n.name),
                      amount: formatRub(n.amount),
                      color,
                      details: n.details || [],
                      allDetails: n.allDetails || null,
                      totalCount: n.count || 0,
                      pctLabel: n.layer === 0
                        ? pct(n.amount, SANKEY_DATA.totalIncome) + "\u00A0" + t.ofIncome
                        : n.layer === 2
                        ? pct(n.amount, SANKEY_DATA.totalExpense) + "\u00A0" + t.ofExpenses
                        : n.layer === 3
                        ? (() => {
                            const nIdx = SANKEY_DATA.nodes.findIndex(x => x.name === n.name && x.layer === 3);
                            const parentLink = SANKEY_DATA.links.find(l => l.target === nIdx);
                            const parentNode = parentLink ? SANKEY_DATA.nodes[parentLink.source] : null;
                            if (parentNode && parentNode.name === "Мелкие расходы") {
                              return pct(n.amount, parentNode.amount) + "\u00A0" + (lang === "en" ? "of Minor exp." : "Мелких расходов");
                            }
                            return pct(n.amount, SANKEY_DATA.nodes?.find(x => x.name === "Т-Банк")?.amount || 476489) + "\u00A0" + t.ofTBankBudget;
                          })()
                        : null,
                      count: n.count,
                    });
                  }}
                  onMouseLeave={hideTooltip}
                  onTouchStart={(e) => {
                    if (!isMobileRef.current) return;
                    e.preventDefault();
                    setHoveredNode(i);
                    showSheet({
                      title: nn(n.name),
                      amount: formatRub(n.amount),
                      color,
                      details: n.details || [],
                      totalCount: n.count || 0,
                      pctLabel: n.layer === 0
                        ? pct(n.amount, SANKEY_DATA.totalIncome) + "\u00A0" + t.ofIncome
                        : n.layer === 2
                        ? pct(n.amount, SANKEY_DATA.totalExpense) + "\u00A0" + t.ofExpenses
                        : n.layer === 3
                        ? (() => {
                            const nIdx = SANKEY_DATA.nodes.findIndex(x => x.name === n.name && x.layer === 3);
                            const parentLink = SANKEY_DATA.links.find(l => l.target === nIdx);
                            const parentNode = parentLink ? SANKEY_DATA.nodes[parentLink.source] : null;
                            if (parentNode && parentNode.name === "Мелкие расходы") {
                              return pct(n.amount, parentNode.amount) + "\u00A0" + (lang === "en" ? "of Minor exp." : "Мелких расходов");
                            }
                            return pct(n.amount, SANKEY_DATA.nodes?.find(x => x.name === "Т-Банк")?.amount || 476489) + "\u00A0" + t.ofTBankBudget;
                          })()
                        : null,
                      count: n.count,
                    });
                  }}
                />
                {/* Labels */}
                {n.layer === 0 && h > 6 && (
                  <text
                    x={n.x0 - 8}
                    y={(n.y0 + n.y1) / 2}
                    textAnchor="end"
                    dominantBaseline="middle"
                    fill="#ccc"
                    fontSize={h > 20 ? cfg.labelMax : cfg.labelMin}
                    fontFamily="'JetBrains Mono', monospace"
                    fontWeight={400}
                  >
                    {labelName(n.name)}
                  </text>
                )}
                {n.layer === 0 && h > 14 && (() => {
                  const amountY = (n.y0 + n.y1) / 2 + 14;
                  const sameLayer = layout.nodes.filter(nd => nd.layer === n.layer).sort((a, b) => a.y0 - b.y0);
                  const idx = sameLayer.indexOf(n);
                  const next = sameLayer[idx + 1];
                  const nextLabelY = next ? (next.y0 + next.y1) / 2 : Infinity;
                  return amountY + 6 < nextLabelY ? (
                    <text
                      x={n.x0 - 8}
                      y={amountY}
                      textAnchor="end"
                      dominantBaseline="middle"
                      fill="#777"
                      fontSize={9}
                      fontFamily="'JetBrains Mono', monospace"
                    >
                      {formatRub(n.amount)}
                    </text>
                  ) : null;
                })()}
                {n.layer === 1 && (
                  <>
                    <text
                      x={(n.x0 + n.x1) / 2}
                      y={n.y0 - 12}
                      textAnchor="middle"
                      fill="#fff"
                      fontSize={13}
                      fontWeight={600}
                      fontFamily="'JetBrains Mono', monospace"
                    >
                      {labelName(n.name)}
                    </text>
                    <text
                      x={(n.x0 + n.x1) / 2}
                      y={n.y1 + 16}
                      textAnchor="middle"
                      fill="#888"
                      fontSize={10}
                      fontFamily="'JetBrains Mono', monospace"
                    >
                      {formatRub(n.amount)}
                    </text>
                  </>
                )}
                {(n.layer === 2 || n.layer === 3) && h > 4 && (() => {
                  if (n.layer === 3) {
                    const sameL3 = layout.nodes.filter(nd => nd.layer === 3);
                    const idx3 = sameL3.indexOf(n);
                    const nCenter = (n.y0 + n.y1) / 2;
                    for (const nb of [sameL3[idx3 - 1], sameL3[idx3 + 1]]) {
                      if (nb && Math.abs(nCenter - (nb.y0 + nb.y1) / 2) < 14 && n.amount <= nb.amount) return null;
                    }
                  }
                  const parentLink = n.layer === 3 ? SANKEY_DATA.links.find(l => l.target === i) : null;
                  const parentSrc = parentLink ? parentLink.source : -1;
                  const minorNodeIdx = SANKEY_DATA.nodes.findIndex(nd => nd.name === "Мелкие расходы");
                  const l3Color = parentSrc === minorNodeIdx ? "#c06050" : "#c8a030";
                  return (
                    <text
                      x={n.x1 + 8}
                      y={(n.y0 + n.y1) / 2}
                      textAnchor="start"
                      dominantBaseline="middle"
                      fill={n.layer === 3 ? l3Color : "#ccc"}
                      fontSize={h > 16 ? cfg.labelMax : cfg.labelMin}
                      fontFamily="'JetBrains Mono', monospace"
                      fontWeight={400}
                    >
                      {labelName(n.name)}
                    </text>
                  );
                })()}
                {n.layer === 2 && h > 8 && (() => {
                  const amountY = (n.y0 + n.y1) / 2 + 14;
                  const sameLayer = layout.nodes.filter(nd => nd.layer === n.layer).sort((a, b) => a.y0 - b.y0);
                  const idx = sameLayer.indexOf(n);
                  const next = sameLayer[idx + 1];
                  const nextLabelY = next ? (next.y0 + next.y1) / 2 : Infinity;
                  return amountY + 6 < nextLabelY ? (
                    <text
                      x={n.x1 + 8}
                      y={amountY}
                      textAnchor="start"
                      dominantBaseline="middle"
                      fill="#777"
                      fontSize={9}
                      fontFamily="'JetBrains Mono', monospace"
                    >
                      {formatRub(n.amount)}
                    </text>
                  ) : null;
                })()}
              </g>
            );
          })}
        </g>
      </svg>
      </div>{/* /transform wrapper */}
      </div>{/* /scroll wrapper */}

      </div>{/* /content */}

      {/* Zoom controls — только мобилка */}
      {isMobile && (
        <div style={{
          position: "fixed", bottom: 24, right: 16, zIndex: 150,
          display: "flex", flexDirection: "column", gap: 6, alignItems: "center",
        }}>
          {zoom.scale > 1.05 && (
            <button
              onClick={() => animateTo({ scale: 1, x: 0, y: 0 })}
              style={zoomBtnStyle}
              title="Reset zoom"
            >1:1</button>
          )}
          <button
            onClick={() => { const n = zoomTo(zoom.scale * 1.4); if (n) commit(n); }}
            style={zoomBtnStyle}
            title="Zoom in"
          >+</button>
          <button
            onClick={() => {
              const n = zoomTo(zoom.scale / 1.4);
              if (n) { if (n.scale <= 1.05) animateTo({ scale: 1, x: 0, y: 0 }); else commit(n); }
            }}
            style={zoomBtnStyle}
            title="Zoom out"
          >−</button>
          <div style={{ fontSize: 10, color: "#666", textAlign: "center", lineHeight: 1 }}>
            {Math.round(zoom.scale * 100)}%
          </div>
        </div>
      )}

      {/* Mobile zoom hint */}
      {isMobile && showHint && (
        <div style={{
          position: "fixed", bottom: 90, left: "50%", transform: "translateX(-50%)",
          background: "rgba(0,0,0,0.7)", color: "#ccc", fontSize: 12,
          padding: "8px 16px", borderRadius: 20, zIndex: 160,
          pointerEvents: "none", whiteSpace: "nowrap",
          animation: "fadeInOut 4s ease forwards",
        }}>
          ⇆ Двумя пальцами — приблизить
        </div>
      )}

      {/* Bottom sheet (mobile) */}
      {isMobile && tooltip && (
        <BottomSheet data={tooltip} onClose={dismissTooltip} t={t} />
      )}

      {/* Tooltip (desktop) */}
      {!isMobile && tooltip && (() => {
        const tooltipW = 340;
        const tooltipH = 260;
        const container = containerRef.current;
        const containerW = container ? container.offsetWidth : dims.w;
        const containerH = container ? container.offsetHeight : dims.h + 100;
        // Default: right-below cursor
        let left = tooltip.x + 24;
        let top = tooltip.y + 24;
        // If doesn't fit on the right — go left
        if (left + tooltipW > containerW) left = tooltip.x - 24 - tooltipW;
        // If doesn't fit below — go above
        if (top + tooltipH > containerH) top = tooltip.y - 24 - tooltipH;
        // Clamp within container
        if (left < 0) left = 4;
        if (top < 0) top = 4;
        
        const displayDetails = (expanded && tooltip.allDetails) ? tooltip.allDetails : tooltip.details;
        
        return (
          <div
            className="tooltip-container"
            style={{ left, top, pointerEvents: pinned ? "auto" : "none" }}
            onClick={(e) => e.stopPropagation()}
          >
            {pinned && (
              <button
                onClick={(e) => { e.stopPropagation(); dismissTooltip(); }}
                style={{
                  position: "absolute", top: 6, right: 6,
                  background: "rgba(255,255,255,0.08)", border: "none",
                  color: "#888", cursor: "pointer", borderRadius: 4,
                  width: 22, height: 22, display: "flex", alignItems: "center",
                  justifyContent: "center", fontSize: 14, lineHeight: 1,
                  padding: 0, transition: "color 0.15s, background 0.15s",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.color = "#fff"; e.currentTarget.style.background = "rgba(255,255,255,0.15)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = "#888"; e.currentTarget.style.background = "rgba(255,255,255,0.08)"; }}
              >
                ✕
              </button>
            )}
            <div className="tooltip-title">{tooltip.title}</div>
            <div className="tooltip-amount" style={{ color: tooltip.color }}>
              {tooltip.amount}
              {tooltip.pctLabel && (
                <span className="stat-badge" style={{ background: "rgba(255,255,255,0.08)", color: "#aaa" }}>
                  {tooltip.pctLabel}
                </span>
              )}
              {tooltip.count && (
                <span className="stat-badge" style={{ background: "rgba(255,255,255,0.06)", color: "#888" }}>
                  {tooltip.count + "\u00A0" + t.ops}
                </span>
              )}
            </div>
            {displayDetails && displayDetails.length > 0 && (
              <div className="tooltip-details">
                {displayDetails.map((d, i) => (
                  <div key={i}>{d}</div>
                ))}
                {!expanded && tooltip.allDetails && tooltip.totalCount <= 20 && (
                  <div style={{ color: "#555", fontStyle: "italic", marginTop: 4 }}>
                    {t.holdCursor}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
}

