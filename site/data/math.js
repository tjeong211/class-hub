/* Loaded by index.html before js/app.js. Plain JavaScript data: keep the commas and quotes.
   Rules for what may go here are in CLAUDE.md (no quiz links, no answer keys / Teacher files, no student info). */

/* UNITS: the unit folders inside the Math and Social Studies period folders (listed in number order).
   goal (optional): the unit's learning goal, e.g. goal:{en:'I can…', es:'Puedo…'}. This Week shows the goal of the current unit.
   onePager (optional, Math): one file with the One Pagers of every lesson — shows first in the unit's One Pagers folder. */
const MATH_UNITS = [
 {folder:'math', n:4, en:'Dividing Fractions', es:'División de fracciones',
  onePager:'https://drive.google.com/file/d/1Q5UKjHkqEmN26lJ0HJNFpsFfAnYlqs8a/view'},
 {folder:'math', n:5, en:'Decimal Arithmetic', es:'Aritmética decimal',
  onePager:'https://drive.google.com/file/d/1xpOol_sVJwwegecV3zFAwqVxfsUH0iIQ/view'},
];

/* LESSONS (Math)
   folder: "math".   unit: unit number.   n: lesson number.
   date:  the day you teach it (YYYY-MM-DD). Teaching it on more than one day? Use dates:['2026-12-15','2026-12-16'].
          Empty date in a unit before the newest unit = that lesson counts as Done.
   added: the day you posted it (YYYY-MM-DD). The 5 newest of the student's class show under "Recent" on Home.
   due:   homework due date (YYYY-MM-DD). Shows on the Homework button, "Due This Week" and "Check Missing Work".
   periods: leave it out to show the lesson in every period, or write e.g. periods:[4] for Period 4 only.
   links: Guided Notes, Teacher's Slides, One Pager, Homework (the homework PDF — done on paper, turned in in class).
          Teacher's Slides: leave "" until after class — students see "Available after class".
          One Pagers also show together in the unit's "One Pagers" folder.
   project:true = the unit project. It shows as "P" at the end of the lesson trail; hw = the student project sheet.
   words: key words as ['English','Spanish'].
   es:   Spanish-version files (optional): es:{notes:'',one:''}. Spanish slides are not made; add slides:'' only if one is made.
         Spanish files live in each unit's "Unit N - Spanish (Español)" Drive folder.
   help: Worked Example and Video Help (optional): help:{worked:'',video:''}. A button only shows when it has a link. */
const LESSONS = [
 {folder:'math', unit:4, n:1, date:'', added:'2026-12-11',
  title:{en:'Division Meanings',es:'Significados de la división'},
  words:[['divide','dividir'],['quotient','cociente'],['divisor','divisor'],['dividend','dividendo'],['equal groups','grupos iguales']],
  links:{notes:'https://drive.google.com/file/d/1VCn5S2Co2Y4UAxzLvIkBxHRikEEYyfrk/view',
         slides:'https://docs.google.com/presentation/d/1qpjMz_HdLHr5hh7jidw-zb26sjB4zDP8oRvY93r1jIY/edit',
         one:'https://drive.google.com/file/d/1uMGiw2oFX8L_6trOaLanUh4XmzXLteLU/view',
         hw:'https://drive.google.com/file/d/10Z4e2J3aun6EOnkCXkFi5gxepv1Vzc7-/view'},
  es:{notes:'https://drive.google.com/file/d/1-gBQSR5WOP4fWVegTNEfPwjQWqW1WXeE/view', one:'https://drive.google.com/file/d/1fLAXMeoZiagUmyI9gcOJM9dayeQ3vqXK/view'}},
 {folder:'math', unit:4, n:2, date:'', added:'2026-12-11',
  title:{en:'Multiply by the Reciprocal',es:'Multiplicar por el recíproco'},
  words:[['reciprocal','recíproco'],['multiply','multiplicar'],['flip','voltear'],['fraction','fracción']],
  links:{notes:'https://drive.google.com/file/d/1jLYGMdQwbhdpDmAZ8SLxZ-1TCR75xeJf/view',
         slides:'https://docs.google.com/presentation/d/1rczFwFjb1M0hn8X2-MycjcRw_yQE5kd2D1VSexFdKCY/edit',
         one:'https://drive.google.com/file/d/1Js-4gdmT9PIMB4LkX7JkjHh5kr_NjWeN/view',
         hw:'https://drive.google.com/file/d/1Bmp174BFYz1-ADKii9tYsCI8qeviCIcr/view'},
  es:{notes:'https://drive.google.com/file/d/1EUelsItqNJiplzpAiulLSDx4eieLiBHr/view', one:'https://drive.google.com/file/d/1MJnCJzaPYTnki_a-Bj3eNUeD5L64Pz2C/view'}},
 {folder:'math', unit:4, n:3, date:'', added:'2026-12-11',
  title:{en:'Dividing Mixed Numbers',es:'Dividir números mixtos'},
  words:[['mixed number','número mixto'],['improper fraction','fracción impropia'],['convert','convertir'],['reciprocal','recíproco']],
  links:{notes:'https://drive.google.com/file/d/14YzOC7LSYgpgwZaZRT4NXC7TbmTFgRQ2/view',
         slides:'https://docs.google.com/presentation/d/1Jlpw4e8NBQvMEBo1Z0Ar9SrSTEBptfceUuns9lIncrI/edit',
         one:'https://drive.google.com/file/d/1BDuZmwZ3cZ5oUW67VCWbhxHdVVsUYcn8/view',
         hw:'https://drive.google.com/file/d/1BHBO6osjgLZdgYNAtuddgDhIo-4uUw4Z/view'},
  es:{notes:'https://drive.google.com/file/d/1g_gojlDGsL0tDYJbVjs6D9Ze3tVHEoFD/view', one:'https://drive.google.com/file/d/1QBh936TqHHuPZyxc4n60zszBvCC-kAse/view'}},
 {folder:'math', unit:4, n:4, date:'', added:'2026-12-11',
  title:{en:'Find the Missing Number',es:'Encuentra el número que falta'},
  words:[['unknown','desconocido'],['equation','ecuación'],['inverse','inverso'],['check','comprobar']],
  links:{notes:'https://drive.google.com/file/d/1AfU8AhWSSud1EzXbmKgwSa_rAN80xnS0/view',
         slides:'https://docs.google.com/presentation/d/1uQwwimfWa97zSd4MGypUWxrqxKTHPzE_pbHI0x4aLq0/edit',
         one:'https://drive.google.com/file/d/1HR-kQdYYvgK2MAPsHvBVB-yqMoLXlLeE/view',
         hw:'https://drive.google.com/file/d/1ZYY0dAyRCHHgUPU8bkR89Zd-fZECObZa/view'},
  es:{notes:'https://drive.google.com/file/d/16JITDHiHjgH-rmSk2D9B0phNIC1xOhiw/view', one:'https://drive.google.com/file/d/1QuepEYwlDmtIUwaE2mInkoBCItqvyA1U/view'}},
 {folder:'math', unit:4, n:5, date:'', added:'2026-12-11',
  title:{en:'Comparing with Division',es:'Comparar con división'},
  words:[['compare','comparar'],['times as much','veces más'],['how many','cuántos'],['quotient','cociente']],
  links:{notes:'https://drive.google.com/file/d/15rfwgW2fhi3Fh6fnrobf9M1YiyHlzwt9/view',
         slides:'https://docs.google.com/presentation/d/1yeHvKyYLXGl-Pyf-Tw2FuKR8sy6ipfXxbsu4LSRaoR8/edit',
         one:'https://drive.google.com/file/d/1njaYEcWDJzGolovFbEBpGY9VuehuKYD8/view',
         hw:'https://drive.google.com/file/d/1xh8iiOrKkijZe8p99BVoRKhw4VdFhOfF/view'},
  es:{notes:'https://drive.google.com/file/d/11brXF1A05f298RFk_j4TfD9fFi8X9KEu/view',
      one:'https://drive.google.com/file/d/1R31E8jORmo6Srl822olv885MxmDhEJ6A/view'}},
 {folder:'math', unit:4, n:6, date:'', added:'2026-12-11',
  title:{en:'Volume with Fractions',es:'Volumen con fracciones'},
  words:[['volume','volumen'],['cubic units','unidades cúbicas'],['length','largo'],['width','ancho'],['height','altura']],
  links:{notes:'https://drive.google.com/file/d/16vSbSOkep_o82kQtZfdOt2a4igxn-RJr/view',
         slides:'https://docs.google.com/presentation/d/1nJp2wPswsVHyuwZQLiuX97eax6qzhjp0m6xHXabiZqc/edit',
         one:'https://drive.google.com/file/d/1DxuGWQQlhG67S82IIbmY166bGAEQw4TQ/view',
         hw:'https://drive.google.com/file/d/1i8sKFz8ygkhFHmzKLr2QUSAP4bnmVggC/view'},
  es:{notes:'https://drive.google.com/file/d/1a6Nx05c1ICvolpLmibXMWP5_UgM797re/view',
      one:'https://drive.google.com/file/d/1YEDVNfbXvflITlF7Sgrh60S3UfqQ7i-B/view'}},
 {folder:'math', unit:4, n:7, project:true, date:'', added:'2026-12-11',
  title:{en:'Winter Bake Sale',es:'Venta de pasteles de invierno'},
  links:{slides:'https://docs.google.com/presentation/d/1kQf5kV2Q_cfIYpx8wdjSgzDksIvT0UpgLPS1wAWDq0w/copy',
         hw:'https://drive.google.com/file/d/1WmDzdl3KyNPVAsmpq3oV3_k1f57437PC/view'}},
 {folder:'math', unit:5, n:1, date:'', added:'2026-12-11',
  title:{en:'Adding and Subtracting Decimals',es:'Sumar y restar decimales'},
  words:[['decimal','decimal'],['place value','valor posicional'],['tenths','décimos'],['hundredths','centésimos'],['line up','alinear']],
  links:{notes:'https://drive.google.com/file/d/1POA4NmbD76wQrJvZ6jYMF54zE-HRrfZf/view',
         slides:'',
         one:'https://drive.google.com/file/d/1Uy7_RE9pbeieNDtE8yk-gvvc0qrV0l6X/view',
         hw:'https://drive.google.com/file/d/1xSQtpaTTlmrtUMEAzcCELQtO8PWWskIM/view'},
  es:{notes:'https://drive.google.com/file/d/1LzT8JbWKnC7vN4EDnAF9Y8ntiYWk6NYQ/view',
      one:'https://drive.google.com/file/d/1arXWsd3ctfVzv-cPkkHxHDKuYvVxfNR_/view'}},
 {folder:'math', unit:5, n:2, date:'', added:'2026-12-14',
  title:{en:'Multiplying Decimals',es:'Multiplicar decimales'},
  words:[['product','producto'],['factor','factor'],['decimal place','lugar decimal'],['whole number','número entero']],
  links:{notes:'https://drive.google.com/file/d/1w5qvg0utmlfZLnQ9MuPpJ0cWktZ-eqzH/view',
         slides:'',
         one:'https://drive.google.com/file/d/1XPdrMCyMVt0n_3cEDtuDKXNgRMv6mk4m/view',
         hw:'https://drive.google.com/file/d/1icloIbCx8r4-NDXNYyN1GdFyZumjD5YS/view'},
      es:{notes:'https://drive.google.com/file/d/1WUq-z8LqqsafqeA3_CYpWaLt4lN9Fck1/view', one:'https://drive.google.com/file/d/10sUNEesJ-oP29BoVV6yAIGQ3YoV2Eomv/view'}},
 {folder:'math', unit:5, n:3, date:'', added:'2026-12-14',
  title:{en:'Long Division',es:'División larga'},
  words:[['dividend','dividendo'],['divisor','divisor'],['quotient','cociente'],['remainder','residuo']],
  links:{notes:'https://drive.google.com/file/d/1Miz_RZNlzwRjSj2WKtEDQr7AKZqBqdl7/view',
         slides:'',
         one:'https://drive.google.com/file/d/1_aB-5LLn7_vpJQEnTqyJnn3hNHV7MH1l/view',
         hw:'https://drive.google.com/file/d/18AlShZqlHJqpUPU6kcD1AnTg90NafTGT/view'},
      es:{notes:'https://drive.google.com/file/d/1Wh71VphLptxX4A-q1a5pp_-dT0aH4NCy/view', one:'https://drive.google.com/file/d/1JZ6TV-FgXM6LTmZiY4L6JHbaSjXje8PQ/view'}},
 {folder:'math', unit:5, n:4, date:'', added:'2026-12-14',
  title:{en:'Dividing Decimals',es:'Dividir decimales'},
  words:[['divisor','divisor'],['dividend','dividendo'],['quotient','cociente'],['decimal point','punto decimal']],
  links:{notes:'https://drive.google.com/file/d/1nkd6Bwf1RQj1DHznvMPagJYKkF_35-od/view',
         slides:'',
         one:'https://drive.google.com/file/d/1tQpvXhfSJLWHc3bj-2XEy1UuhcAhgDRP/view',
         hw:'https://drive.google.com/file/d/1KaM8o7gehMCHVZwS18V6LoFdlsQEvNo8/view'},
      es:{notes:'https://drive.google.com/file/d/1wRSL-rWqRv7fNUOxF8zzZHBPWqUKrc57/view', one:'https://drive.google.com/file/d/1pm674Mxx3rRtbiB465pxP-T-Dg-6eQ4t/view'}},
 {folder:'math', unit:5, n:5, date:'', added:'2026-12-14',
  title:{en:'Distributive Property',es:'Propiedad distributiva'},
  words:[['distributive property','propiedad distributiva'],['greatest common factor (GCF)','máximo común divisor (MCD)'],['sum','suma'],['product','producto'],['equivalent','equivalente']],
  links:{notes:'https://drive.google.com/file/d/1-4iehpm8RF9jHLCMYZJMptixP1oW_AVv/view',
         slides:'',
         one:'https://drive.google.com/file/d/1ri8C3EE4TkkqSs4CWZ5ovJQCYujQuYi9/view',
         hw:'https://drive.google.com/file/d/1_ZHZmIx4-4URb3EPCWY2aLRAhqQYyHPc/view'},
      es:{notes:'https://drive.google.com/file/d/11QeyDaTHirJorynPp_wvIcO48WQgkF1q/view', one:'https://drive.google.com/file/d/12DLNZuagk-uPYgIWtoTAge-ApERGjCjP/view'}}
];
