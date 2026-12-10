export const initialState = {
  version: 1,
  chapterOrder: ['origem','linha-tempo','admiracao','declaracao','filme','memorias','cartas','carinho'],
  heroCover: 'mem-0449',
  heroSubtitle: 'Uma amizade que começou na escola, atravessou o tempo e guardou sentimentos que merecem ser contados.',
  heroQuote: 'Há histórias que começam com uma amizade e, sem percebermos, tornam-se muito maiores dentro do nosso coração.',
  finalSignature: 'dbuh kretxeu kih ta amau juh',
  audioUrl: '',
  gallery: [
    {id:'mem-portra',type:'image',src:'assets/images/350656062_597384599127506_7925165476162807934_n.jpg',caption:'Um retrato para guardar',alt:'Retrato de Riri',album:'Retratos'},
    {id:'mem-0013',type:'image',src:'assets/images/img-20230626-wa0013.jpg',caption:'Um momento especial sob as luzes',alt:'Riri num momento especial sob as luzes do palco',album:'Momentos especiais'},
    {id:'mem-0014',type:'image',src:'assets/images/img-20230626-wa0014.jpg',caption:'A presença que ilumina o palco',alt:'Riri num palco iluminado',album:'Momentos especiais'},
    {id:'mem-0015',type:'image',src:'assets/images/img-20230626-wa0015.jpg',caption:'Uma noite para recordar',alt:'Riri num momento de palco à noite',album:'Momentos especiais'},
    {id:'mem-0017',type:'image',src:'assets/images/img-20230626-wa0017.jpg',caption:'Um instante entre tantas recordações',alt:'Riri num momento especial',album:'Momentos especiais'},
    {id:'mem-0018',type:'image',src:'assets/images/img-20230626-wa0018.jpg',caption:'Mais uma página bonita da história',alt:'Riri num momento de palco',album:'Momentos especiais'},
    {id:'mem-0049',type:'image',src:'assets/images/img-20230627-wa0049.jpg',caption:'Uma conquista para celebrar',alt:'Riri a celebrar uma conquista',album:'Momentos especiais'},
    {id:'mem-0005',type:'image',src:'assets/images/img_0005.jpg',caption:'Um retrato de Junior',alt:'Retrato de Junior ao ar livre',album:'Retratos'},
    {id:'mem-0006',type:'image',src:'assets/images/img_0006-1.jpg',caption:'Outro retrato para guardar',alt:'Retrato de Junior ao ar livre',album:'Retratos'},
    {id:'mem-0420',type:'image',src:'assets/images/img_0420.jpg',caption:'As páginas de onde tudo começou',alt:'Um grupo reunido numa memória escolar',album:'Escola e memórias'},
    {id:'mem-0441',type:'image',src:'assets/images/img_0441.jpg',caption:'Um momento partilhado',alt:'Riri e Junior juntos ao ar livre',album:'Momentos partilhados'},
    {id:'mem-0445',type:'image',src:'assets/images/img_0445.jpg',caption:'Uma recordação a dois',alt:'Riri e Junior lado a lado',album:'Momentos partilhados'},
    {id:'mem-0446',type:'image',src:'assets/images/img_0446.jpg',caption:'Ao lado um do outro',alt:'Riri e Junior num momento descontraído',album:'Momentos partilhados'},
    {id:'mem-0447',type:'image',src:'assets/images/img_0447.jpg',caption:'Uma conversa sem pressa',alt:'Riri e Junior a conversar ao ar livre',album:'Momentos partilhados'},
    {id:'mem-0449',type:'image',src:'assets/images/img_0449.jpg',caption:'Um instante tranquilo',alt:'Riri e Junior a olhar um para o outro',album:'Momentos partilhados'},
    {id:'mem-0450',type:'image',src:'assets/images/img_0450.jpg',caption:'Um abraço que fica na memória',alt:'Riri e Junior num abraço amigável',album:'Momentos partilhados'},
    {id:'mem-0682',type:'image',src:'assets/images/img_0682.jpg',caption:'Uma fotografia, um dia, uma memória',alt:'Riri e Junior numa fotografia juntos',album:'Momentos partilhados'}
  ],
  timeline: [
    {id:'time-school',label:'O começo',title:'Os tempos da escola',description:'Foi na escola que os nossos caminhos se cruzaram. Uma amizade começou sem saber até onde o tempo a levaria.',photoId:'mem-0420'},
    {id:'time-talks',label:'Uma conversa de cada vez',title:'As primeiras conversas',description:'Vieram as palavras, as brincadeiras e a facilidade de estar à conversa. Guarda aqui os detalhes que só nós conhecemos.',photoId:'mem-0441'},
    {id:'time-laughs',label:'Pequenos grandes momentos',title:'As brincadeiras e as gargalhadas',description:'Há lembranças que ainda hoje nos fazem sorrir. Acrescenta aqui a que te vem primeiro à memória.',photoId:'mem-0446'},
    {id:'time-now',label:'Até hoje',title:'Uma amizade que permanece',description:'A vida continuou, mas continuamos bons amigos. E isso, por si só, já é uma parte bonita da nossa história.',photoId:'mem-0449'}
  ],
  admiration: [
    {id:'admire-1',text:'Uma pessoa que admiro profundamente.'},
    {id:'admire-2',text:'Um sorriso que merece ser visto todos os dias.'},
    {id:'admire-3',text:'Uma personalidade que torna tudo mais especial.'},
    {id:'admire-4',text:'Uma mulher que merece conquistar todos os seus sonhos.'},
    {id:'admire-5',text:'Alguém cuja presença tem um significado enorme para mim.'},
    {id:'admire-6',text:'Uma pessoa que quero sempre ver feliz.'}
  ],
  letters: [
    {id:'letter-1',title:'O que nunca te disse',body:'Durante muito tempo, encontrei razões para guardar estas palavras. Hoje escolho dizê-las com calma: a tua amizade é uma parte muito querida da minha vida, e aquilo que sinto por ti cresceu para além do que alguma vez planeei.'},
    {id:'letter-2',title:'O quanto te admiro',body:'Admiro a pessoa que és, a forma como segues o teu caminho e a luz que levas contigo. Espero que nunca duvides de tudo aquilo que és capaz de conquistar.'},
    {id:'letter-3',title:'Se pudesses olhar através dos meus olhos',body:'Verias alguém cuja presença se tornou especial sem pedir licença. Verias também um amigo que deseja, acima de tudo, que sejas feliz — qualquer que seja o lugar que lhe caiba na tua vida.'},
    {id:'letter-4',title:'Uma amizade que significa muito',body:'A nossa amizade não é um degrau nem uma promessa de que algo tem de mudar. É uma história real, com o seu próprio valor. Quero continuar a respeitá-la e a cuidar dela.'},
    {id:'letter-5',title:'O que o meu coração sente',body:'O meu coração sente algo maior do que amizade. Não te escrevo para pedir uma resposta, nem para mudar o que somos à força. Escrevo porque queria que soubesses — com sinceridade, carinho e liberdade.'}
  ],
  comfort: [
    'Espero que nunca percas essa maneira especial de iluminar os dias.',
    'Se hoje ainda não sorriste, fica aqui o meu motivo para te oferecer um sorriso.',
    'És uma pessoa incrível e nunca quero que te esqueças disso.',
    'Independentemente de tudo, continuarei a torcer pela tua felicidade.'
  ],
  albums: ['Escola e memórias','Momentos partilhados','Momentos especiais','Retratos']
};
