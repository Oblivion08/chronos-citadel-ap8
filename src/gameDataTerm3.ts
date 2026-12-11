import type { Level } from './gameData'
export const levels: Level[] = [
  {
    "week": 1,
    "realm": "The Divided World",
    "title": "Cold War",
    "subtitle": "Cold War",
    "image": "/lessons/term3/gate-1.webp",
    "color": "#60a5fa",
    "icon": "🌐",
    "orderPrompt": "Ayusin ang mga pangyayari ayon sa panahon.",
    "orderItems": [],
    "miniGame": "match",
    "miniTitle": "Match the Alliance",
    "matchPairs": [
      {
        "left": "NATO",
        "right": "Kolektibong depensa"
      },
      {
        "left": "Warsaw Pact",
        "right": "Alyansa ng USSR at mga kaalyado"
      },
      {
        "left": "Marshall Plan",
        "right": "Pagbangon ng ekonomiya sa Europa"
      },
      {
        "left": "Truman Doctrine",
        "right": "Pagpigil sa paglaganap ng komunismo"
      }
    ],
    "questions": [
      {
        "prompt": "Nais ng US na tulungan ang mga bansang Europeo na makabangon mula sa digmaan. Aling programa ang angkop?",
        "choices": [
          "NATO",
          "Marshall Plan",
          "Warsaw Pact",
          "Space Race"
        ],
        "answer": 1,
        "explanation": "Ang Marshall Plan ay programang pang-ekonomiya."
      },
      {
        "prompt": "Bakit tinawag na Cold War ang tunggalian ng US at USSR?",
        "choices": [
          "Hindi sila direktang naglaban sa malawakang digmaan",
          "Wala silang anumang tunggalian",
          "Iisang ideolohiya ang kanilang itinaguyod",
          "Sa kalakalan lamang sila nagpaligsahan"
        ],
        "answer": 0,
        "explanation": "Nagkaroon ng matinding tunggalian nang walang direktang malawakang digmaan ng dalawang superpower."
      },
      {
        "prompt": "Aling alyansa ang itinatag noong 1949?",
        "choices": [
          "ASEAN",
          "Warsaw Pact",
          "United Nations",
          "NATO"
        ],
        "answer": 3,
        "explanation": "Itinatag ang NATO noong Abril 4, 1949."
      },
      {
        "prompt": "Ano ang ipinakita ng Space Race?",
        "choices": [
          "Pagwawakas ng lahat ng alyansa",
          "Pagkakaisa sa iisang pamahalaan",
          "Kompetisyon sa agham at teknolohiya",
          "Pagtigil ng pananaliksik"
        ],
        "answer": 2,
        "explanation": "Nagpaligsahan ang US at USSR sa teknolohiya at kalawakan."
      },
      {
        "prompt": "Ano ang pinakamainam na aral mula sa Cold War?",
        "choices": [
          "Palakihin ang hidwaan",
          "Isulong ang diplomasya at kooperasyon",
          "Iwasan ang lahat ng ugnayan",
          "Ipilit ang sariling ideolohiya"
        ],
        "answer": 1,
        "explanation": "Mahalaga ang diplomasya sa pag-iwas sa digmaan."
      }
    ]
  },
  {
    "week": 2,
    "realm": "Crisis of Nations",
    "title": "Mga krisis ng Cold War",
    "subtitle": "Mga krisis ng Cold War",
    "image": "/lessons/term3/gate-2.webp",
    "color": "#e8b565",
    "icon": "⏳",
    "orderPrompt": "Ayusin ang mga pangyayari ayon sa panahon.",
    "orderItems": [
      "Korean War (1950)",
      "Vietnam War (1955)",
      "Cuban Missile Crisis (1962)",
      "Soviet-Afghan War (1979)",
      "Pag-alis ng Soviet troops (1989)"
    ],
    "miniGame": "order",
    "miniTitle": "Restore the Timeline",
    "questions": [
      {
        "prompt": "Anong kasunduan ang nagpahinto sa labanan sa Korea noong 1953?",
        "choices": [
          "Armistice",
          "Marshall Plan",
          "Warsaw Pact",
          "Paris Agreement"
        ],
        "answer": 0,
        "explanation": "Ang armistice ay tigil-putukan; nanatiling hati ang Korea."
      },
      {
        "prompt": "Bakit naging mapanganib ang Cuban Missile Crisis?",
        "choices": [
          "Tinapos nito ang diplomasya sa buong mundo",
          "Nagsimula ito ng krisis sa pagkain",
          "Pinagbawal nito ang kalakalan sa Asya",
          "Halos humantong ito sa digmaang nuklear"
        ],
        "answer": 3,
        "explanation": "Naging matindi ang panganib ng nuklear na tunggalian."
      },
      {
        "prompt": "Aling bansa ang sinuportahan ng US sa Vietnam War?",
        "choices": [
          "Hilagang Vietnam",
          "Soviet Union",
          "Timog Vietnam",
          "China"
        ],
        "answer": 2,
        "explanation": "Sinuportahan ng US ang Timog Vietnam."
      },
      {
        "prompt": "Ano ang epekto ng mahabang digmaan sa Afghanistan sa USSR?",
        "choices": [
          "Nawala ang lahat ng suliranin",
          "Nadagdagan ang pasaning pang-ekonomiya",
          "Lumakas ang ekonomiya nang tuluy-tuloy",
          "Natapos agad ang tunggalian"
        ],
        "answer": 1,
        "explanation": "Naging magastos ang digmaan at nagpahina sa USSR."
      },
      {
        "prompt": "Kailan natapos ang pag-alis ng Soviet troops sa Afghanistan?",
        "choices": [
          "Pebrero 15, 1989",
          "Hulyo 27, 1953",
          "Oktubre 1962",
          "Disyembre 1979"
        ],
        "answer": 0,
        "explanation": "Natapos ang pag-alis noong Pebrero 15, 1989."
      }
    ]
  },
  {
    "week": 3,
    "realm": "Fall of the Iron Curtain",
    "title": "Daigdig matapos ang Cold War",
    "subtitle": "Daigdig matapos ang Cold War",
    "image": "/lessons/term3/gate-3.webp",
    "color": "#8bd4ca",
    "icon": "🏰",
    "orderPrompt": "Ayusin ang mga pangyayari ayon sa panahon.",
    "orderItems": [
      "Pagbubukas ng Berlin Wall (1989)",
      "Muling pagsasama ng Germany (1990)",
      "Pagkawatak-watak ng USSR (1991)"
    ],
    "miniGame": "order",
    "miniTitle": "Rebuild the Timeline",
    "questions": [
      {
        "prompt": "Aling reporma ang nagtaguyod ng mas bukas na impormasyon?",
        "choices": [
          "Perestroika",
          "Containment",
          "Apartheid",
          "Glasnost"
        ],
        "answer": 3,
        "explanation": "Ang Glasnost ay patakaran ng pagiging bukas."
      },
      {
        "prompt": "Ano ang layunin ng Perestroika?",
        "choices": [
          "Pagpapatayo ng Berlin Wall",
          "Pagbubuo ng NATO",
          "Reporma sa sistema at ekonomiya",
          "Pagpigil sa kalakalan"
        ],
        "answer": 2,
        "explanation": "Layunin nito ang restructuring ng sistema at ekonomiya."
      },
      {
        "prompt": "Ano ang sinagisag ng pagbubukas ng Berlin Wall?",
        "choices": [
          "Paglawak ng kolonyalismo",
          "Paghina ng pagkakahati ng Europa",
          "Pagbuo ng USSR",
          "Pagsisimula ng Cold War"
        ],
        "answer": 1,
        "explanation": "Sumagisag ito sa pagtatapos ng pagkakahati."
      },
      {
        "prompt": "Ano ang nangyari sa USSR noong 1991?",
        "choices": [
          "Nahati ito sa 15 malayang bansa",
          "Naging kasapi ito ng NATO",
          "Naging kolonya ito ng Britain",
          "Naging isang bagong imperyo ito"
        ],
        "answer": 0,
        "explanation": "Nagwakas ang USSR noong Disyembre 1991."
      },
      {
        "prompt": "Ano ang ibig sabihin ng multipolar na daigdig?",
        "choices": [
          "Iisang bansa ang namamahala",
          "Dalawang bansa lamang ang umiiral",
          "Walang pandaigdigang ugnayan",
          "Maraming sentro ng kapangyarihan"
        ],
        "answer": 3,
        "explanation": "Maraming bansa at grupo ang may pandaigdigang impluwensiya."
      }
    ]
  },
  {
    "week": 4,
    "realm": "Champions of Freedom",
    "title": "Pandaigdigang kilusan para sa demokrasya",
    "subtitle": "Pandaigdigang kilusan para sa demokrasya",
    "image": "/lessons/term3/gate-4.webp",
    "color": "#c4a4fa",
    "icon": "⚖️",
    "orderPrompt": "Ayusin ang mga pangyayari ayon sa panahon.",
    "orderItems": [],
    "miniGame": "match",
    "miniTitle": "Match the Hero",
    "matchPairs": [
      {
        "left": "Malcolm X",
        "right": "Self-determination"
      },
      {
        "left": "Martin Luther King Jr.",
        "right": "Mapayapang pakikibaka"
      },
      {
        "left": "Lech Wałęsa",
        "right": "Solidarity"
      },
      {
        "left": "Nelson Mandela",
        "right": "Anti-apartheid"
      }
    ],
    "questions": [
      {
        "prompt": "Aling kilusan ang tumutol sa diskriminasyong panlahi sa Estados Unidos?",
        "choices": [
          "Space Race",
          "Warsaw Pact",
          "Civil Rights Movement",
          "Marshall Plan"
        ],
        "answer": 2,
        "explanation": "Itinaguyod nito ang pantay na karapatang sibil."
      },
      {
        "prompt": "Sino ang kilala sa mapayapang pakikibaka para sa karapatang sibil?",
        "choices": [
          "Lech Wałęsa",
          "Martin Luther King Jr.",
          "Mikhail Gorbachev",
          "Harry Truman"
        ],
        "answer": 1,
        "explanation": "Itinaguyod ni King ang nonviolence."
      },
      {
        "prompt": "Ano ang ipinaglaban ng Solidarity sa Poland?",
        "choices": [
          "Karapatan ng manggagawa",
          "Pagbabalik ng apartheid",
          "Paglawak ng imperyo",
          "Pagbabawal sa unyon"
        ],
        "answer": 0,
        "explanation": "Nagsimula ito bilang kilusang manggagawa."
      },
      {
        "prompt": "Ano ang layunin ng anti-apartheid movement?",
        "choices": [
          "Palawakin ang segregasyon",
          "Limitahan ang karapatang bumoto",
          "Ipagbawal ang pakikilahok",
          "Wakasan ang diskriminasyong panlahi"
        ],
        "answer": 3,
        "explanation": "Tinutulan nito ang sistemang apartheid."
      },
      {
        "prompt": "Ano ang pagkakatulad ng mga kilusang ito?",
        "choices": [
          "Pagpigil sa demokratikong pakikilahok",
          "Pagpapalakas ng diskriminasyon",
          "Pagsusulong ng karapatan at katarungan",
          "Pagwawakas ng lahat ng protesta"
        ],
        "answer": 2,
        "explanation": "Itinaguyod nila ang dignidad at mga karapatan."
      }
    ]
  },
  {
    "week": 5,
    "realm": "Council of Nations",
    "title": "United Nations at ang Pilipinas",
    "subtitle": "United Nations at ang Pilipinas",
    "image": "/lessons/term3/gate-5.webp",
    "color": "#62b8ed",
    "icon": "🕊️",
    "orderPrompt": "Ayusin ang mga pangyayari ayon sa panahon.",
    "orderItems": [],
    "miniGame": "match",
    "miniTitle": "Council Mission",
    "matchPairs": [
      {
        "left": "General Assembly",
        "right": "Talakayan ng mga kasaping bansa"
      },
      {
        "left": "Security Council",
        "right": "Kapayapaan at seguridad"
      },
      {
        "left": "ICJ",
        "right": "Legal na usapin ng mga bansa"
      },
      {
        "left": "Secretariat",
        "right": "Pang-araw-araw na gawain ng UN"
      }
    ],
    "questions": [
      {
        "prompt": "Ano ang pangunahing layunin ng UN?",
        "choices": [
          "Pagsakop ng mga bansa",
          "Pandaigdigang kapayapaan at seguridad",
          "Pagbabawal sa diplomasya",
          "Pagpapalawak ng digmaan"
        ],
        "answer": 1,
        "explanation": "Itinatag ang UN para sa kapayapaan at kooperasyon."
      },
      {
        "prompt": "Kailan itinatag ang UN?",
        "choices": [
          "Oktubre 24, 1945",
          "Abril 4, 1949",
          "Mayo 14, 1955",
          "Disyembre 26, 1991"
        ],
        "answer": 0,
        "explanation": "Nagkabisa ang UN Charter noong Oktubre 24, 1945."
      },
      {
        "prompt": "Aling organo ang humahatol sa legal na usapin sa pagitan ng mga bansa?",
        "choices": [
          "General Assembly",
          "Secretariat",
          "Security Council",
          "International Court of Justice"
        ],
        "answer": 3,
        "explanation": "Ang ICJ ang pangunahing hukumang panghukuman ng UN."
      },
      {
        "prompt": "Paano nakatutulong ang Pilipinas sa UN?",
        "choices": [
          "Pag-iwas sa lahat ng talakayan",
          "Pagbabawal sa tulong makatao",
          "Pakikilahok sa peacekeeping missions",
          "Pagpapalakas ng tunggalian"
        ],
        "answer": 2,
        "explanation": "Nakilahok ang Pilipinas sa mga peacekeeping mission."
      },
      {
        "prompt": "Anong programa ang tumutulong sa pangmatagalang kaunlaran?",
        "choices": [
          "Warsaw Pact",
          "Sustainable Development Goals",
          "Space Race",
          "Truman Doctrine"
        ],
        "answer": 1,
        "explanation": "Ang SDGs ay tumutugon sa kahirapan at iba pang hamon."
      }
    ]
  },
  {
    "week": 6,
    "realm": "Guardians of Health",
    "title": "Mga isyung pangkalusugan at panlipunan",
    "subtitle": "Mga isyung pangkalusugan at panlipunan",
    "image": "/lessons/term3/gate-6.webp",
    "color": "#77d9a3",
    "icon": "🛡️",
    "orderPrompt": "Ayusin ang mga pangyayari ayon sa panahon.",
    "orderItems": [],
    "miniGame": "match",
    "miniTitle": "Health Defense",
    "matchPairs": [
      {
        "left": "WHO",
        "right": "Koordinasyong pangkalusugan"
      },
      {
        "left": "Testing",
        "right": "Pagtukoy ng impeksiyon"
      },
      {
        "left": "Bakuna",
        "right": "Proteksiyon laban sa malubhang sakit"
      },
      {
        "left": "Health education",
        "right": "Wastong kaalaman sa pag-iwas"
      }
    ],
    "questions": [
      {
        "prompt": "Aling organisasyon ang nangunguna sa pandaigdigang koordinasyong pangkalusugan?",
        "choices": [
          "WHO",
          "WTO",
          "NATO",
          "IMF"
        ],
        "answer": 0,
        "explanation": "Ang WHO ay nakatuon sa kalusugan."
      },
      {
        "prompt": "Anong virus ang sanhi ng COVID-19?",
        "choices": [
          "HIV",
          "H5N1",
          "Influenza B",
          "SARS-CoV-2"
        ],
        "answer": 3,
        "explanation": "Ang SARS-CoV-2 ang virus na sanhi ng COVID-19."
      },
      {
        "prompt": "May kumakalat na maling impormasyon tungkol sa sakit. Ano ang dapat gawin?",
        "choices": [
          "Ibahagi agad ang post",
          "Itago ang lahat ng impormasyon",
          "Suriin ang mapagkakatiwalaang health sources",
          "Umasa sa sabi-sabi"
        ],
        "answer": 2,
        "explanation": "Mahalaga ang beripikadong impormasyon."
      },
      {
        "prompt": "Ano ang mahalagang benepisyo ng bakuna laban sa COVID-19?",
        "choices": [
          "Garantisadong walang impeksiyon",
          "Pagbaba ng panganib ng malubhang sakit",
          "Paggamot sa lahat ng sakit",
          "Pagpigil sa lahat ng uri ng virus"
        ],
        "answer": 1,
        "explanation": "Nakababawas ang bakuna sa panganib ng malubhang sakit."
      },
      {
        "prompt": "Ano ang ipinakitang hamon ng distribusyon ng bakuna?",
        "choices": [
          "Hindi pantay na akses sa serbisyong pangkalusugan",
          "Walang pangangailangan sa kooperasyon",
          "Pare-pareho ang yaman ng bansa",
          "Hindi mahalaga ang sistema ng kalusugan"
        ],
        "answer": 0,
        "explanation": "Mahalaga ang patas na akses sa kalusugan."
      }
    ]
  },
  {
    "week": 7,
    "realm": "Defenders of Peace",
    "title": "Terorismo: sanhi, epekto at pagtugon",
    "subtitle": "Terorismo: sanhi, epekto at pagtugon",
    "image": "/lessons/term3/gate-7.webp",
    "color": "#f3b189",
    "icon": "🤝",
    "orderPrompt": "Ayusin ang mga pangyayari ayon sa panahon.",
    "orderItems": [],
    "miniGame": "match",
    "miniTitle": "Peace and Security Challenge",
    "matchPairs": [
      {
        "left": "International cooperation",
        "right": "Pagtutulungan ng mga bansa"
      },
      {
        "left": "Edukasyon",
        "right": "Pag-iwas sa marahas na ekstremismo"
      },
      {
        "left": "Suportang psychosocial",
        "right": "Pagtulong sa apektadong tao"
      },
      {
        "left": "Karapatang pantao",
        "right": "Makatarungang pagpapatupad ng batas"
      }
    ],
    "questions": [
      {
        "prompt": "Ano ang pangunahing epekto ng terorismo sa komunidad?",
        "choices": [
          "Paglago ng tiwala",
          "Pagdami ng oportunidad",
          "Pagkakaroon ng matatag na kapayapaan",
          "Takot at kawalan ng seguridad"
        ],
        "answer": 3,
        "explanation": "Nagdudulot ito ng takot at pinsala sa komunidad."
      },
      {
        "prompt": "Paano nakatutulong ang internasyonal na kooperasyon?",
        "choices": [
          "Pinapalala ang hidwaan",
          "Pinipigilan ang diplomasya",
          "Nagbabahagi ng kaalaman at suporta sa pag-iwas",
          "Iniiwasan ang pagtutulungan"
        ],
        "answer": 2,
        "explanation": "Mahalaga ang koordinasyon sa pag-iwas at pagtugon."
      },
      {
        "prompt": "Ano ang layunin ng deradicalization programs?",
        "choices": [
          "Palalimin ang diskriminasyon",
          "Tulungan ang tao na lumayo sa marahas na ekstremismo",
          "Palakasin ang karahasan",
          "Ipagbawal ang edukasyon"
        ],
        "answer": 1,
        "explanation": "Nagbibigay ang mga programa ng edukasyon at suporta."
      },
      {
        "prompt": "Ano ang dapat isaalang-alang sa pagpapatupad ng batas laban sa terorismo?",
        "choices": [
          "Seguridad at karapatang pantao",
          "Seguridad lamang",
          "Paghihiganti lamang",
          "Interes ng iisang pangkat"
        ],
        "answer": 0,
        "explanation": "Dapat makatarungan at gumagalang sa karapatan ang pagtugon."
      },
      {
        "prompt": "Ano ang responsableng hakbang ng mag-aaral sa mapanlinlang na balita?",
        "choices": [
          "Ibahagi kaagad",
          "Gumanti sa kapwa",
          "Magpakalat ng haka-haka",
          "Suriin at iulat sa pinagkakatiwalaang nakatatanda"
        ],
        "answer": 3,
        "explanation": "Ang mapanuring paggamit ng impormasyon ay nakatutulong sa kapayapaan."
      }
    ]
  },
  {
    "week": 8,
    "realm": "World in Crisis",
    "title": "Mga isyung pandaigdig",
    "subtitle": "Mga isyung pandaigdig",
    "image": "/lessons/term3/gate-8.webp",
    "color": "#c8df73",
    "icon": "🌱",
    "orderPrompt": "Ayusin ang mga pangyayari ayon sa panahon.",
    "orderItems": [],
    "miniGame": "match",
    "miniTitle": "Problem and Solution",
    "matchPairs": [
      {
        "left": "Climate change",
        "right": "Renewable energy"
      },
      {
        "left": "Financial crisis",
        "right": "Reporma sa sektor pinansyal"
      },
      {
        "left": "Terorismo",
        "right": "Kooperasyon at edukasyon"
      },
      {
        "left": "Pagkasira ng kagubatan",
        "right": "Reforestation"
      }
    ],
    "questions": [
      {
        "prompt": "Saan nagsimula ang krisis pinansyal noong 2008?",
        "choices": [
          "Sektor ng edukasyon sa Europe",
          "Sektor ng agrikultura sa Asya",
          "Sektor ng pabahay at pananalapi sa US",
          "Sektor ng turismo sa Africa"
        ],
        "answer": 2,
        "explanation": "Nagsimula ito sa mga suliranin sa pabahay at pananalapi."
      },
      {
        "prompt": "Aling organisasyon ang nagbibigay ng tulong pinansyal at gabay sa mga bansa?",
        "choices": [
          "NATO",
          "IMF",
          "WHO",
          "ICJ"
        ],
        "answer": 1,
        "explanation": "Ang IMF ay institusyong pang-ekonomiya at pinansyal."
      },
      {
        "prompt": "Alin ang greenhouse gas?",
        "choices": [
          "Carbon dioxide",
          "Helium",
          "Neon",
          "Argon"
        ],
        "answer": 0,
        "explanation": "Ang carbon dioxide ay nakapag-aambag sa pag-init ng daigdig."
      },
      {
        "prompt": "Aling hakbang ang nakababawas sa emisyon mula sa enerhiya?",
        "choices": [
          "Pagdaragdag ng fossil fuels",
          "Pagsusunog ng kagubatan",
          "Pagwawaldas ng kuryente",
          "Paggamit ng solar at wind energy"
        ],
        "answer": 3,
        "explanation": "Ang renewable energy ay nakatutulong sa pagbawas ng emisyon."
      },
      {
        "prompt": "Bakit mahalaga ang pandaigdigang kooperasyon?",
        "choices": [
          "Magkakapareho ang lahat ng suliranin",
          "Walang tungkulin ang mga mamamayan",
          "Lumalagpas sa hangganan ng bansa ang mga suliranin",
          "Iisang bansa ang may pananagutan"
        ],
        "answer": 2,
        "explanation": "Nangangailangan ng sama-samang tugon ang mga global na isyu."
      }
    ]
  },
  {
    "week": 9,
    "realm": "The United World",
    "title": "Globalisasyon: konsepto, epekto at hamon",
    "subtitle": "Globalisasyon: konsepto, epekto at hamon",
    "image": "/lessons/term3/gate-9.webp",
    "color": "#f3d779",
    "icon": "🌍",
    "orderPrompt": "Ayusin ang mga pangyayari ayon sa panahon.",
    "orderItems": [],
    "miniGame": "match",
    "miniTitle": "Global Connection",
    "matchPairs": [
      {
        "left": "Ekonomiko",
        "right": "Kalakalan at pamumuhunan"
      },
      {
        "left": "Politikal",
        "right": "Kasunduan ng mga bansa"
      },
      {
        "left": "Kultural",
        "right": "Pagpapalitan ng kultura"
      },
      {
        "left": "Pakikilahok",
        "right": "Sama-samang pagkilos ng mamamayan"
      }
    ],
    "questions": [
      {
        "prompt": "Ang lokal na negosyo ay nagbebenta sa ibang bansa online. Anong aspekto ito?",
        "choices": [
          "Politikal",
          "Ekonomiko",
          "Kultural",
          "Pangkalusugan"
        ],
        "answer": 1,
        "explanation": "Ang pandaigdigang kalakalan ay aspektong ekonomiko."
      },
      {
        "prompt": "Ang kabataan ay natututo ng musika mula sa ibang bansa. Anong aspekto ito?",
        "choices": [
          "Kultural",
          "Ekonomiko",
          "Militar",
          "Politikal"
        ],
        "answer": 0,
        "explanation": "Pagpapalitan ito ng kultura."
      },
      {
        "prompt": "Aling sitwasyon ang nagpapakita ng global inequality?",
        "choices": [
          "Pantay na pagkakataon sa edukasyon",
          "Malawak na kooperasyon sa kalusugan",
          "Pantay na distribusyon ng yaman",
          "Hindi pantay na akses sa oportunidad at serbisyo"
        ],
        "answer": 3,
        "explanation": "Ang inequality ay hindi pagkakapantay-pantay."
      },
      {
        "prompt": "Ano ang layunin ng Paris Agreement?",
        "choices": [
          "Palawakin ang alyansang militar",
          "Itaguyod ang diskriminasyon",
          "Tugunan ang pagbabago ng klima",
          "Limitahan ang edukasyon"
        ],
        "answer": 2,
        "explanation": "Ang kasunduan ay nakatuon sa climate action."
      },
      {
        "prompt": "Paano magiging responsableng global citizen ang mag-aaral?",
        "choices": [
          "Iwasan ang lahat ng ibang kultura",
          "Maging mapanuri at makilahok sa makabuluhang pagkilos",
          "Ipagwalang-bahala ang kalikasan",
          "Ibahagi ang lahat ng balita"
        ],
        "answer": 1,
        "explanation": "Mahalaga ang mapanuring isip at responsableng pakikilahok."
      }
    ]
  }
]
