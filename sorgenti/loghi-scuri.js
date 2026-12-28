// Sul blu si usa la versione chiara del logo, senza cerchio; dove manca (o si legge peggio) resta quella normale con un filo chiaro.
const NODARK=new Set(['97','98','99','2308']);
// Loghi salvati in stemmi/: "l"+codice senza punti; quelli larghi hanno un po' più di spazio.
const SALVATI=new Set('afc.w.asian.cup arg.supercopa.internacional arg.trofeo_de_la_campeones bra.supercopa_do_brazil caf.championship caf.confed caf.cosafa caf.w.nations campeones.cup can.w.nsl chi.super_cup col.superliga concacaf.central.american.cup concacaf.w.champions_cup concacaf.w.gold conmebol.america.femenina den.1 eng.charity eng.w.fa eng.w.league_cup esp.copa_de_la_reina esp.w.1 fra.super_cup fra.w.1 ger.super_cup ind.2 ita.super_cup ksa.kings.cup mex.campeon mex.w.1 ned.supercup nor.1 par.1.supercopa por.taca.portugal rsa.1 sco.cis sco.tennents uefa.w.europa uefa.w.nations usa.ncaa.m.1 usa.ncaa.w.1 usa.usl.l1.cup usa.w.usl.1 uefa.wchampions concacaf.leagues.cup mex.1 fifa.worldq.afc fifa.worldq.ofc conmebol.sudamericana conmebol.libertadores bra.copa_do_brazil uru.1 tur.1 eng.w.1 bel.1 arg.2'.split(' '));
const LARGHI=new Set('campeones.cup can.w.nsl col.superliga conmebol.america.femenina eng.charity esp.w.1 nor.1 usa.w.usl.1 concacaf.leagues.cup mex.1 fifa.worldq.afc fifa.worldq.ofc bra.copa_do_brazil'.split(' '));
// Le qualificazioni (e la coppa femminile olandese) portano il logo della loro competizione.
const COME={'sco.2':'sco.1','sco.2.promotion.relegation':'sco.1','uefa.champions_qual':'uefa.champions','uefa.europa_qual':'uefa.europa','uefa.europa.conf_qual':'uefa.europa.conf','uefa.euro_u21_qual':'uefa.euro_u21','uefa.wchampions_qual':'uefa.wchampions','fifa.wworldq.uefa':'fifa.wwc','afc.champions_qual':'afc.champions','afc.cup_qual':'afc.cup','caf.nations_qual':'caf.nations','eng.fa_qual':'eng.fa','concacaf.gold_qual':'concacaf.gold','sco.tennents_qual':'sco.tennents','ned.w.knvb_cup':'ned.cup','bel.promotion.relegation':'bel.1','ger.playoff.relegation':'ger.1','ned.playoff.relegation':'ned.1','ned.3.promotion.relegation':'ned.2','eng.w.promotion.relegation':'eng.w.1','bol.ply.rel':'bol.1','concacaf.champions_cup':'concacaf.champions'};
const logo=(k,white)=>{
  const s=COME[k]||k.replace(/^(\w+\.\d)\.promotion\.relegation$/,'$1'),o=k===s?own(k):'',n=LOGO[s],std=`https://a.espncdn.com/i/leaguelogos/soccer/500/${n}.png`;
  if(o)return white?`<span class="logo"><img src="stemmi/${o}.png" alt=""></span>`:`<span class="logo sc ${o}"><img src="stemmi/${o}scuro.png?2" alt=""></span>`;
  if(SALVATI.has(s)&&!(white&&n)){const f='l'+s.replace(/[^a-z0-9]/g,'');return`<span class="logo${white?'':' sc'+(LARGHI.has(s)?' largo':'')}"><img src="stemmi/${f}${white?'':'scuro'}.png" alt="" loading="lazy"></span>`}
  if(!n||NOLOGO.has(std))return'';
  if(white)return`<span class="logo"><img src="${std}" alt="" loading="lazy"></span>`;
  const no=NODARK.has(String(n));
  return`<span class="logo sc${no?' filo':''}"><img src="${no?std:std.replace('/500/','/500-dark/')}" alt="" loading="lazy"></span>`;
};
