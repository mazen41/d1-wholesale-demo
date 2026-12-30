"use client";
import {useEffect,useMemo,useState} from "react";

const fmt=n=>Math.round(n).toLocaleString("en-US");
const TIERS={A:12,B:8,C:0};
const CATS=[
 {id:"cosmetics",ar:"عناية وتجميل",en:"Beauty & Care",icon:"🧴",color:"#7c3aed"},
 {id:"food",ar:"مواد غذائية",en:"Foodstuffs",icon:"🥫",color:"#b45309"},
 {id:"hardware",ar:"أدوات وخردوات",en:"Hardware",icon:"🔩",color:"#334155"},
 {id:"phone",ar:"إكسسوارات موبايل",en:"Phone Accessories",icon:"📱",color:"#0369a1"}];
const NAMES={
 cosmetics:[["شامبو أعشاب","Herbal Shampoo"],["كريم ترطيب","Moisturising Cream"],["صابون طبيعي","Natural Soap"],["زيت شعر","Hair Oil"],["معجون أسنان","Toothpaste"],["مزيل عرق","Deodorant"],["غسول وجه","Face Wash"],["بلسم شعر","Hair Conditioner"],["كريم يدين","Hand Cream"],["جل استحمام","Shower Gel"]],
 food:[["زيت عباد الشمس","Sunflower Oil"],["سكر أبيض","White Sugar"],["أرز مصري","Egyptian Rice"],["مكرونة","Pasta"],["شاي أسود","Black Tea"],["قهوة مطحونة","Ground Coffee"],["صلصة طماطم","Tomato Paste"],["دقيق فاخر","Premium Flour"],["عسل أسود","Molasses"],["تمر مجفف","Dried Dates"]],
 hardware:[["مسامير صلب","Steel Screws"],["مفصلات أبواب","Door Hinges"],["أقفال نحاس","Brass Locks"],["شريط عازل","Insulation Tape"],["لمبات LED","LED Bulbs"],["بطاريات AA","AA Batteries"],["أسلاك كهرباء","Electric Wire"],["دهان أبيض","White Paint"],["مقابض أبواب","Door Handles"],["سليكون مانع تسرب","Sealant Silicone"]],
 phone:[["جراب موبايل","Phone Case"],["شاحن سريع","Fast Charger"],["كابل USB-C","USB-C Cable"],["سماعات سلكية","Wired Earphones"],["زجاج حماية","Screen Protector"],["باور بانك","Power Bank"],["حامل موبايل","Phone Holder"],["سماعات بلوتوث","Bluetooth Earbuds"],["شاحن سيارة","Car Charger"],["كارت ميموري","Memory Card"]]};
const VARIANTS={cosmetics:[["١٠٠ مل","100ml"],["٢٠٠ مل","200ml"]],food:[["٥٠٠ جم","500g"],["١ كجم","1kg"]],hardware:[["صغير","Small"],["كبير","Large"]],phone:[["أسود","Black"],["أبيض","White"]]};

function seedProducts(){
 const out=[];let n=1000;
 CATS.forEach((c,ci)=>{NAMES[c.id].forEach((nm,i)=>{n++;
  const units=[12,24,48][(i+ci)%3];
  const price=240+((i*173+ci*311)%2600);
  out.push({id:"p"+n,sku:"NOOR-"+n,cat:c.id,nameAr:nm[0]+" النور",nameEn:"Al-Noor "+nm[1],icon:c.icon,color:c.color,
   unitsPerCarton:units,moqCartons:[1,2,3,2][(i+ci)%4],listPrice:price,active:true,
   variants:VARIANTS[c.id].map((v,vi)=>({id:"v"+n+"-"+vi,labelAr:v[0],labelEn:v[1],sku:"NOOR-"+n+"-"+(vi+1),
     priceDelta:vi?Math.round(price*.35):0,
     stock:{cairo:((i*13+vi*29+ci*7)%46),giza:((i*19+vi*11+ci*5)%38)}}))});
 });});
 // guarantee low/out examples
 out[2].variants[0].stock={cairo:0,giza:0};out[5].variants[1].stock={cairo:2,giza:1};
 out[14].variants[0].stock={cairo:0,giza:0};out[27].variants[0].stock={cairo:3,giza:0};
 out[33].variants[1].stock={cairo:0,giza:0};
 return out;
}
const RETAILER_SEED=[
 ["محل السلام","Al-Salam Store","المنصورة","Mansoura","B",120000,34000],
 ["سوبر ماركت النيل","Nile Supermarket","طنطا","Tanta","A",250000,98000],
 ["محل البركة","Al-Baraka Store","أسيوط","Assiut","C",60000,12000],
 ["تجار الإسكندرية","Alex Traders","الإسكندرية","Alexandria","A",300000,141000],
 ["محل الهدى","Al-Huda Store","الزقازيق","Zagazig","B",100000,27000],
 ["أسواق المنيا","Minya Markets","المنيا","Minya","B",90000,41000],
 ["محل الأمل","Al-Amal Store","القاهرة","Cairo","C",50000,8000],
 ["سوبر ماركت الجيزة","Giza Supermarket","الجيزة","Giza","A",200000,76000],
 ["محل الشروق","Al-Shorouk Store","بنها","Banha","B",80000,19000],
 ["تجار الصعيد","Upper Egypt Traders","سوهاج","Sohag","C",70000,23000],
 ["محل الرضا","Al-Reda Store","المحلة","Mahalla","B",110000,52000],
 ["أسواق الدلتا","Delta Markets","دمياط","Damietta","A",220000,88000]];
function tierPrice(p,variant,tier,qtyCartons=1){
 let price=(p.listPrice+(variant?variant.priceDelta:0))*(1-TIERS[tier]/100);
 if(qtyCartons>=25)price*=.95;else if(qtyCartons>=10)price*=.97;
 return Math.round(price);
}
function stockTotal(v){return v.stock.cairo+v.stock.giza}
function stockState(v){const s=stockTotal(v);return s===0?"out":s<=6?"low":"in"}

function makeSeed(){
 const products=seedProducts();
 const retailers=RETAILER_SEED.map((r,i)=>({id:"r"+(i+1),nameAr:r[0],nameEn:r[1],cityAr:r[2],cityEn:r[3],
  tier:r[4],creditLimit:r[5],creditUsed:r[6],status:"approved",
  email:i===0?"retailer-b@demo.local":i===1?"retailer-a@demo.local":i===2?"retailer-c@demo.local":"retailer"+(i+1)+"@demo.local",
  phone:"0100 000 00"+String(10+i)}));
 const line=(pi,vi,qty,old)=>{const p=products[pi],v=p.variants[vi];
  return {pid:p.id,vid:v.id,sku:v.sku,nameAr:p.nameAr+" — "+v.labelAr,nameEn:p.nameEn+" — "+v.labelEn,
   qtyCartons:qty,unitsPerCarton:p.unitsPerCarton,unitCartonPrice:old||tierPrice(p,v,"B",qty)};};
 const mkOrder=(num,rid,status,daysAgo,lines,payment="unpaid")=>{
  const sub=lines.reduce((s,l)=>s+l.qtyCartons*l.unitCartonPrice,0);
  return {id:"o"+num,number:"ORD-"+num,retailerId:rid,status,daysAgo,lines,subtotal:sub,deliveryFee:250,total:sub+250,
   paymentMethod:"cod",paymentStatus:payment,zone:"الدقهلية",stockApplied:["confirmed","preparing","shipped","delivered"].includes(status),notes:""};};
 const orders=[
  mkOrder(1042,"r1","pending",0,[line(0,0,3),line(10,1,2)]),
  mkOrder(1041,"r1","delivered",6,[line(0,0,4,Math.round(tierPrice(products[0],products[0].variants[0],"B",4)*.92)),line(5,1,2),line(33,1,2)],"paid"),
  mkOrder(1040,"r1","shipped",2,[line(20,0,5),line(21,1,3)]),
  mkOrder(1039,"r2","confirmed",1,[line(11,0,10),line(12,1,6)]),
  mkOrder(1038,"r4","preparing",1,[line(30,0,8),line(35,0,4)]),
  mkOrder(1037,"r3","pending",0,[line(22,1,2)]),
  mkOrder(1036,"r6","delivered",9,[line(15,0,6),line(16,1,4)],"paid"),
  mkOrder(1035,"r8","delivered",12,[line(1,1,12)],"partial"),
  mkOrder(1034,"r5","cancelled",5,[line(25,0,3)]),
  mkOrder(1033,"r9","confirmed",3,[line(36,1,5),line(37,0,5)]),
  mkOrder(1032,"r11","pending",0,[line(7,0,4)]),
  mkOrder(1031,"r12","shipped",4,[line(18,1,9)],"partial"),
  mkOrder(1030,"r7","delivered",15,[line(28,0,2)],"paid"),
  mkOrder(1029,"r10","preparing",2,[line(3,1,6),line(24,0,4)])];
 const qline=(pi,vi,qty,price,avail,alt)=>{const p=products[pi],v=p.variants[vi];
  return {pid:p.id,vid:v.id,sku:v.sku,descAr:p.nameAr+" — "+v.labelAr,descEn:p.nameEn+" — "+v.labelEn,qty,unitPrice:price,availability:avail,alternative:alt||""};};
 const quotes=[
  {id:"q207",number:"QTE-207",retailerId:"r1",status:"requested",daysAgo:0,expiresInDays:null,fileName:"boq-demo.xlsx",version:1,
   lines:[qline(20,0,10,null,"pending"),qline(21,0,6,null,"pending"),qline(22,1,4,null,"pending"),qline(23,0,8,null,"pending"),qline(24,1,5,null,"pending"),qline(25,0,3,null,"pending"),qline(26,1,7,null,"pending"),qline(27,0,4,null,"pending"),{pid:null,vid:null,sku:"—",descAr:"قفل باب إلكتروني (غير مدرج)",descEn:"Electronic door lock (unlisted)",qty:2,unitPrice:null,availability:"pending",alternative:""},{pid:null,vid:null,sku:"—",descAr:"حساس حركة (غير مدرج)",descEn:"Motion sensor (unlisted)",qty:12,unitPrice:null,availability:"pending",alternative:""}]},
  {id:"q206",number:"QTE-206",retailerId:"r2",status:"sent",daysAgo:5,expiresInDays:2,fileName:"",version:1,
   lines:[qline(10,0,20,tierPrice(products[10],products[10].variants[0],"A",20),"available"),qline(14,1,6,tierPrice(products[14],products[14].variants[1],"A",6),"available")]},
  {id:"q205",number:"QTE-205",retailerId:"r1",status:"expired",daysAgo:12,expiresInDays:-5,fileName:"boq-old.pdf",version:1,
   lines:[qline(30,0,5,900,"available")]},
  {id:"q204",number:"QTE-204",retailerId:"r4",status:"accepted",daysAgo:8,expiresInDays:0,fileName:"",version:2,
   lines:[qline(35,0,6,tierPrice(products[35],products[35].variants[0],"A",6),"available")]},
  {id:"q203",number:"QTE-203",retailerId:"r6",status:"revision",daysAgo:3,expiresInDays:4,fileName:"",version:1,
   lines:[qline(15,1,8,tierPrice(products[15],products[15].variants[1],"B",8),"available")]}];
 return {products,retailers,orders,quotes,
  applications:[{id:"a1",companyAr:"محل النور الجديد",companyEn:"New Light Store",contact:"أحمد سمير",cityAr:"الفيوم",cityEn:"Fayoum",phone:"0100 111 2222",email:"newstore@demo.local",volume:"٥٠ ألف شهريا",status:"pending"}],
  zones:[["القاهرة","Cairo",150,3000],["الجيزة","Giza",180,3000],["الدقهلية","Dakahlia",250,5000],["الإسكندرية","Alexandria",300,5000],["الغربية","Gharbia",220,4000],["أسيوط","Assiut",450,8000],["المنيا","Minya",400,7000],["الشرقية","Sharqia",230,4000]].map((z,i)=>({id:"z"+i,nameAr:z[0],nameEn:z[1],fee:z[2],minOrder:z[3]})),
  announcements:[{ar:"قائمة أسعار ديسمبر سارية — خصم إضافي عند ١٠ كراتين فأكثر",en:"December price list live — extra discount at 10+ cartons"},{ar:"آخر موعد لطلبات التوصيل قبل العطلة: الخميس ٢ ظهرا",en:"Delivery order cutoff before the holiday: Thursday 2pm"}],
  activity:[{text:"Seed demo data loaded / تم تحميل بيانات تجريبية",when:"demo"}],
  notifications:[{text:"ORD-1042 pending confirmation (demo log, not sent)",when:"demo"}],
  templates:[],cart:[],cartOwner:null,session:null,seq:{order:1043,quote:208}};
}
const KEY="d1-wholesale-v1";

export default function Page(){
 const [db,setDb]=useState(null);
 const [lang,setLang]=useState("ar");
 const [view,setView]=useState({name:"landing"});
 const [msg,setMsg]=useState("");
 const [adminTab,setAdminTab]=useState("dashboard");
 const [priceEdits,setPriceEdits]=useState({});
 const [appTier,setAppTier]=useState("B");const [appCredit,setAppCredit]=useState(80000);
 const [cartZone,setCartZone]=useState("z2");const [cartPay,setCartPay]=useState("cod");const [cartNotes,setCartNotes]=useState("");const [cartTpl,setCartTpl]=useState("");
 const [catQ,setCatQ]=useState("");const [catCat,setCatCat]=useState("all");const [catStock,setCatStock]=useState("all");const [catSort,setCatSort]=useState("name");
 const [loginEmail,setLoginEmail]=useState("");const [loginPw,setLoginPw]=useState("");
 const [applyForm,setApplyForm]=useState({companyAr:"",contact:"",cityAr:"",phone:"",email:"",volume:""});
 const [boqFile,setBoqFile]=useState("");const [boqLines,setBoqLines]=useState([{desc:"",qty:1}]);
 const [prodVi,setProdVi]=useState(0);const [prodQty,setProdQty]=useState(null);const [prodFor,setProdFor]=useState(null);
 const [err,setErr]=useState("");
 const ar=lang==="ar";
 const L=(a,e)=>ar?a:e;
 useEffect(()=>{try{const s=localStorage.getItem(KEY);setDb(s?JSON.parse(s):makeSeed());}catch(e){setDb(makeSeed());}},[]);
 useEffect(()=>{if(db)localStorage.setItem(KEY,JSON.stringify(db));},[db]);
 useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dir=ar?"rtl":"ltr";},[lang,ar]);
 const session=db?db.session:null;
 const me=session&&session.type==="retailer"?db.retailers.find(r=>r.id===session.id):null;
 const isAdmin=session&&session.type==="admin";
 const role=isAdmin?session.role:null;
 function upd(fn){setDb(prev=>{const d=JSON.parse(JSON.stringify(prev));fn(d);return d;});}
 function log(d,text){d.activity.unshift({text,when:new Date().toLocaleString("en-GB")});}
 function notify(d,text){d.notifications.unshift({text,when:new Date().toLocaleString("en-GB")});}
 function go(name,extra){setView(Object.assign({name},extra||{}));setErr("");window.scrollTo(0,0);}
 if(!db)return <div className="wrap"><p>…</p></div>;

 const prod=id=>db.products.find(p=>p.id===id);
 const retailer=id=>db.retailers.find(r=>r.id===id);
 const cartLines=db.cart.map(c=>{const p=prod(c.pid),v=p.variants.find(x=>x.id===c.vid);
  return {...c,p,v,price:tierPrice(p,v,me?me.tier:"C",c.qtyCartons)};});
 const cartSubtotal=cartLines.reduce((s,l)=>s+l.price*l.qtyCartons,0);

 function login(email,password){
  const admins={"owner@demo.local":"owner","sales@demo.local":"sales","warehouse@demo.local":"warehouse"};
  if(password!=="demo1234"){setErr(L("كلمة المرور غير صحيحة","Wrong password"));return;}
  if(admins[email]){upd(d=>{d.session={type:"admin",role:admins[email]};});go("admin");setMsg(L("تم تسجيل الدخول كإدارة","Signed in as admin"));return;}
  const r=db.retailers.find(x=>x.email===email);
  if(!r){setErr(L("لا يوجد حساب بهذا البريد — قدّم طلب فتح حساب","No account with this email — apply for an account"));return;}
  if(r.status!=="approved"){setErr(L("الحساب غير مفعّل بعد — تواصل مع المبيعات","Account not approved yet — contact sales"));return;}
  upd(d=>{d.session={type:"retailer",id:r.id};if(d.cartOwner!==r.id){d.cart=[];d.cartOwner=r.id;}});
  go("dashboard");setMsg(L("أهلا بعودتك","Welcome back"));
 }
 function logout(){upd(d=>{d.session=null;});go("landing");}
 function addToCart(pid,vid,qty){
  const p=prod(pid);
  if(qty<p.moqCartons){setErr(L(`الحد الأدنى للطلب ${p.moqCartons} كرتونة لهذا الصنف` ,`MOQ is ${p.moqCartons} cartons for this item`));return false;}
  upd(d=>{const ex=d.cart.find(c=>c.pid===pid&&c.vid===vid);
   if(ex)ex.qtyCartons+=qty;else d.cart.push({pid,vid,qtyCartons:qty});d.cartOwner=me.id;});
  setErr("");setMsg(L("تمت الإضافة إلى السلة","Added to cart"));return true;
 }
 function setCartQty(idx,qty){upd(d=>{if(qty<=0)d.cart.splice(idx,1);else d.cart[idx].qtyCartons=qty;});}
 function reorder(order){
  const flags=[];const items=[];
  order.lines.forEach(l=>{if(!l.pid)return;const p=prod(l.pid),v=p.variants.find(x=>x.id===l.vid);
   const now=tierPrice(p,v,me.tier,l.qtyCartons);
   if(now!==l.unitCartonPrice)flags.push(`${l.sku}: ${L("تغيّر السعر","price changed")} ${fmt(l.unitCartonPrice)} ← ${fmt(now)}`);
   const st=stockState(v);
   if(st!=="in")flags.push(`${l.sku}: ${st==="out"?L("غير متوفر حاليا","out of stock"):L("مخزون منخفض","low stock")}`);
   if(st!=="out")items.push({pid:l.pid,vid:l.vid,qtyCartons:Math.max(l.qtyCartons,p.moqCartons)});});
  upd(d=>{d.cart=items;d.cartOwner=me.id;});
  go("cart");setMsg(flags.length?L("أعيد الطلب مع تنبيهات: ","Reordered with flags: ")+flags.join(" · "):L("تم نسخ الطلب السابق إلى السلة","Previous order copied to cart"));
 }
 function submitOrder(zone,paymentMethod,notes){
  const z=db.zones.find(x=>x.id===zone);
  for(const l of cartLines){if(l.qtyCartons<l.p.moqCartons){setErr(L(`صنف ${l.v.sku} أقل من الحد الأدنى ${l.p.moqCartons} كرتونة`,`${l.v.sku} is below MOQ ${l.p.moqCartons} cartons`));return;}}
  if(cartSubtotal<z.minOrder){setErr(L(`قيمة الطلب أقل من الحد الأدنى لمنطقتك بمبلغ ${fmt(z.minOrder-cartSubtotal)} جنيه`,`Order is ${fmt(z.minOrder-cartSubtotal)} EGP below your zone minimum`));return;}
  let num;
  upd(d=>{num="ORD-"+d.seq.order++;
   d.orders.unshift({id:"o"+num,number:num,retailerId:me.id,status:"pending",daysAgo:0,
    lines:cartLines.map(l=>({pid:l.pid,vid:l.vid,sku:l.v.sku,nameAr:l.p.nameAr+" — "+l.v.labelAr,nameEn:l.p.nameEn+" — "+l.v.labelEn,qtyCartons:l.qtyCartons,unitsPerCarton:l.p.unitsPerCarton,unitCartonPrice:l.price})),
    subtotal:cartSubtotal,deliveryFee:z.fee,total:cartSubtotal+z.fee,paymentMethod,paymentStatus:"unpaid",
    zone:z.nameAr,stockApplied:false,notes:notes||""});
   d.cart=[];notify(d,num+" pending confirmation (demo log, not sent)");log(d,"Order "+num+" submitted by "+me.nameEn);});
  go("orders");setMsg(L("تم إرسال الطلب — بانتظار تأكيد المبيعات","Order submitted — awaiting sales confirmation"));
 }
 function createQuote(fileName,manualLines){
  let num;
  upd(d=>{num="QTE-"+d.seq.quote++;
   d.quotes.unshift({id:"q"+num,number:num,retailerId:me.id,status:"requested",daysAgo:0,expiresInDays:null,fileName:fileName||"",version:1,lines:manualLines});
   notify(d,num+" quote requested (demo log, not sent)");log(d,"Quote "+num+" requested by "+me.nameEn);});
  go("quotes");setMsg(L("تم إرسال طلب التسعير","Quote request sent"));
 }
 function acceptQuote(q){
  if(q.status==="expired"||(q.expiresInDays!==null&&q.expiresInDays<0)){setErr(L("انتهت صلاحية عرض السعر — اطلب تحديثه","Quote expired — request a refresh"));return;}
  let num;
  upd(d=>{const qq=d.quotes.find(x=>x.id===q.id);qq.status="accepted";num="ORD-"+d.seq.order++;
   const lines=qq.lines.filter(l=>l.availability==="available").map(l=>({pid:l.pid,vid:l.vid,sku:l.sku,nameAr:l.descAr,nameEn:l.descEn,qtyCartons:l.qty,unitsPerCarton:1,unitCartonPrice:l.unitPrice}));
   const sub=lines.reduce((s,l)=>s+l.qtyCartons*l.unitCartonPrice,0);
   d.orders.unshift({id:"o"+num,number:num,retailerId:me.id,status:"pending",daysAgo:0,lines,subtotal:sub,deliveryFee:250,total:sub+250,paymentMethod:"cod",paymentStatus:"unpaid",zone:"—",stockApplied:false,notes:"From "+qq.number});
   notify(d,qq.number+" accepted → "+num+" (demo log)");log(d,"Quote "+qq.number+" accepted, order "+num+" created");});
  go("orders");setMsg(L("تم قبول العرض وإنشاء طلب بدون إعادة كتابة","Quote accepted — order created without retyping"));
 }
 // admin actions
 function applyStock(d,order,dir){ // dir -1 reserve/decrement, +1 restore
  order.lines.forEach(l=>{if(!l.pid)return;const p=d.products.find(x=>x.id===l.pid);if(!p)return;
   const v=p.variants.find(x=>x.id===l.vid);if(!v)return;let q=l.qtyCartons;
   if(dir<0){const takeC=Math.min(v.stock.cairo,q);v.stock.cairo-=takeC;q-=takeC;v.stock.giza=Math.max(0,v.stock.giza-q);}
   else v.stock.cairo+=q;});
 }
 function setOrderStatus(order,status){
  upd(d=>{const o=d.orders.find(x=>x.id===order.id);const was=o.stockApplied;
   if(["confirmed","preparing","shipped","delivered"].includes(status)&&!was){applyStock(d,o,-1);o.stockApplied=true;}
   if(status==="cancelled"&&was){applyStock(d,o,1);o.stockApplied=false;}
   o.status=status;notify(d,o.number+" → "+status+" (demo log, not sent)");log(d,"Order "+o.number+" status → "+status+" by "+role);});
  setMsg(L("تم تحديث حالة الطلب","Order status updated"));
 }
 function approveApplication(app,tier,credit){
  upd(d=>{const a=d.applications.find(x=>x.id===app.id);a.status="approved";
   d.retailers.push({id:"r"+Date.now(),nameAr:a.companyAr,nameEn:a.companyEn,cityAr:a.cityAr,cityEn:a.cityEn,tier,creditLimit:Number(credit)||50000,creditUsed:0,status:"approved",email:a.email,phone:a.phone});
   log(d,"Application approved: "+a.companyEn+" tier "+tier);notify(d,"Welcome invite to "+a.email+" (demo log)");});
  setMsg(L("تم اعتماد التاجر وتعيين الشريحة — كلمة المرور التجريبية demo1234","Retailer approved with tier — demo password demo1234"));
 }
 const statusLabel=s=>({pending:L("بانتظار التأكيد","Pending confirmation"),confirmed:L("تم التأكيد","Confirmed"),preparing:L("قيد التجهيز","Preparing"),shipped:L("تم الشحن","Shipped"),delivered:L("تم التسليم","Delivered"),cancelled:L("ملغي","Cancelled"),
  requested:L("طلب تسعير جديد","Quote requested"),sent:L("تم إرسال العرض","Quote sent"),accepted:L("مقبول","Accepted"),expired:L("منتهي الصلاحية","Expired"),revision:L("طلب تعديل","Revision requested"),rejected:L("مرفوض","Rejected")}[s]||s);
 const statusBadge=s=>s==="delivered"||s==="accepted"?"badge green":s==="cancelled"||s==="expired"||s==="rejected"?"badge":s==="pending"||s==="requested"?"badge amber":"badge blue";

 function Landing(){
  const feats=[
   ["🧾","#fff3e6",L("تسعير BOQ","BOQ quotes"),L("ارفع جدول الكميات أو اكتب الأصناف، واستلم عرضا مسعّرا صالحا ٧ أيام مع بدائل للأصناف غير المتوفرة.","Upload a bill of quantities or type lines; get a priced quote valid 7 days, with alternatives for unavailable items.")],
   ["🔁","#e6f7fb",L("إعادة طلب فورية","One-tap reorder"),L("كرر طلبك السابق مع تنبيه فوري بأي سعر تغيّر أو مخزون انخفض قبل ما تأكد.","Repeat your last order with instant flags for price changes or low stock, before you confirm.")],
   ["📦","#eaf7ef",L("كراتين وحد أدنى واضح","Clear cartons & MOQ"),L("محتوى الكرتونة والحد الأدنى وسعر شريحتك وكسر الكمية — كلها قبل ما تطلب.","Carton contents, MOQ, your tier price and qty breaks — all before you order.")],
   ["🚚","#f1eafd",L("متابعة الطلب والائتمان","Order & credit tracking"),L("من التأكيد للتجهيز للشحن للتسليم، وحالة الدفع وحد الائتمان لحظة بلحظة.","Confirmation to preparing to shipped to delivered, plus live payment and credit state.")]];
  return <div>
   <section className="hero"><div className="hero-grid">
    <div>
     <span className="eyebrow"><i></i>{L("بوابة التجار المعتمدين — الأسعار داخل الحساب فقط","Approved-retailer portal — prices inside accounts only")}</span>
     <h1>{L("طلبات الجملة كلها","All your wholesale orders")} <span className="hl">{L("في مكان واحد","in one place")}</span>{L("، بدون مكالمات تأكيد"," — no confirmation calls")}</h1>
     <p>{L("أسعار شريحتك، الكراتين والحد الأدنى، حالة المخزون في مخزنين، إعادة طلب بضغطة واحدة، وتسعير جداول الكميات BOQ — بدل جروبات الواتساب والتليجرام ورسائل التأكيد طوال اليوم.","Your tier prices, cartons & MOQ, stock across two warehouses, one-tap reorder, and BOQ quote pricing — instead of WhatsApp/Telegram groups and all-day confirmation chats.")}</p>
     <div className="row" style={{marginTop:20}}>
      <button className="btn" onClick={()=>go("apply")}>{L("اطلب فتح حساب تاجر","Apply for a retailer account")} ←</button>
      <button className="btn ghost" onClick={()=>go("login")}>{L("تسجيل دخول التجار","Retailer login")}</button></div>
     <div className="hero-stats">
      <div><b>40+</b><span>{L("صنف بالكتالوج","catalogue items")}</span></div>
      <div><b>2</b><span>{L("مخزن — القاهرة والجيزة","warehouses — Cairo & Giza")}</span></div>
      <div><b>7 {L("أيام","days")}</b><span>{L("صلاحية عرض السعر","quote validity")}</span></div>
      <div><b>A/B/C</b><span>{L("شرائح أسعار للتجار","retailer price tiers")}</span></div>
     </div>
    </div>
    <div style={{position:"relative"}}>
     <div className="float-card fc2">🏷 {L("شريحة B","Tier B")} <b>−8%</b></div>
     <div className="mock" aria-hidden="true">
      <div className="mock-head"><b>{L("لوحة التاجر","Retailer dashboard")}</b><span className="badge green">{L("حساب معتمد","Approved")}</span></div>
      <div className="mock-kpis">
       <div className="mock-kpi"><span>{L("طلبات جارية","Open orders")}</span><b>3</b> <em>▲</em></div>
       <div className="mock-kpi"><span>{L("عروض بانتظارك","Quotes awaiting")}</span><b>1</b></div>
       <div className="mock-kpi"><span>{L("الائتمان المستخدم","Credit used")}</span><b>28%</b></div>
      </div>
      <div className="bars">{[38,55,44,70,58,84,66,95,78,100].map((h,i)=><i key={i} style={{height:h+"%"}}></i>)}</div>
      <div className="mock-row"><span className="mono">ORD-1042</span><span>{L("زيت عباد الشمس × ١٠ كراتين","Sunflower oil × 10 cartons")}</span><span className="badge amber">{L("بانتظار التأكيد","Pending")}</span></div>
      <div className="mock-row"><span className="mono">QTE-207</span><span>{L("جدول كميات — ١٠ أصناف","BOQ — 10 lines")}</span><span className="badge blue">{L("قيد التسعير","Being priced")}</span></div>
      <div className="mock-row"><span className="mono">ORD-1040</span><span>{L("أدوات وخردوات","Hardware")}</span><span className="badge green">{L("تم الشحن","Shipped")}</span></div>
     </div>
     <div className="float-card fc1">🔁 {L("إعادة طلب بضغطة","One-tap reorder")} <b>ORD-1041</b></div>
    </div>
   </div></section>

   <div className="grid">
    {feats.map((f,i)=><div className="card feat" key={i}><div className="fic" style={{background:f[1]}}>{f[0]}</div><h3>{f[2]}</h3><p className="muted">{f[3]}</p></div>)}
   </div>

   <div className="panel"><div className="row between"><h3 style={{margin:0}}>{L("أقسام التوزيع","Distribution categories")}</h3>
    <span className="muted">{L("مخزنان: القاهرة والجيزة — توصيل للمحافظات برسوم وحد أدنى معلن لكل منطقة داخل الحساب.","Two warehouses: Cairo & Giza — governorate delivery with published fees and minimums inside the account.")}</span></div>
    <div className="row" style={{marginTop:14}}>{CATS.map(c=><span className="chip" key={c.id}>{c.icon} {ar?c.ar:c.en}</span>)}</div></div>

   <h2>{L("إزاي بتشتغل؟","How it works")}</h2>
   <div className="steps">
    {[[L("قدّم طلب حساب","Apply"),L("بيانات محلك وحجم طلباتك المتوقع في دقيقتين.","Your shop details and expected volume in two minutes.")],
      [L("اعتماد وشريحة سعر","Approval & tier"),L("المبيعات تراجع وتعين شريحتك A أو B أو C وحد الائتمان.","Sales reviews and assigns your A/B/C tier and credit limit.")],
      [L("اطلب بالكرتونة","Order by carton"),L("أسعار شريحتك والمخزون والحد الأدنى ظاهرين قبل الطلب.","Your tier prices, stock and MOQ visible before ordering.")],
      [L("تأكيد ومتابعة","Confirm & track"),L("تأكيد، تجهيز، شحن، تسليم — وكل خطوة بإشعار.","Confirmed, preparing, shipped, delivered — notified at each step.")]]
     .map((st,i)=><div className="step" key={i}><div className="num">{i+1}</div><h3>{st[0]}</h3><p className="muted" style={{margin:0}}>{st[1]}</p></div>)}
   </div>

   <h2>{L("شرائح أسعار التجار","Retailer price tiers")}</h2>
   <div className="grid">
    {[["A","−12%",L("للتجار الأعلى حجما","Highest-volume retailers"),0],
      ["B","−8%",L("للمحلات النشطة بانتظام","Regularly active shops"),1],
      ["C",L("سعر القائمة","List price"),L("للحسابات الجديدة","New accounts"),0]]
     .map((t,i)=><div className={"card tier-card"+(t[3]?" hot":"")} key={i}>
      <div className="tletter">{t[0]}</div><div className="price">{t[1]}</div>
      <p className="muted">{t[2]}</p>
      <p className="muted small">{L("خصم إضافي: ١٠+ كراتين −٣٪ · ٢٥+ كرتونة −٥٪","Extra: 10+ cartons −3% · 25+ cartons −5%")}</p></div>)}
   </div>

   <div className="cta-band"><div><h2>{L("جاهز تطلب بدون مكالمات؟","Ready to order without the calls?")}</h2>
    <p>{L("قدّم طلب فتح حساب، وبعد الاعتماد هتشوف أسعار شريحتك وتطلب وتعيد طلبك وتسعّر جداول الكميات من مكان واحد.","Apply for an account; once approved you see your tier prices and can order, reorder and price BOQs from one place.")}</p></div>
    <button className="btn" onClick={()=>go("apply")}>{L("اطلب فتح حساب تاجر","Apply for a retailer account")} ←</button></div>
  </div>;
 }
 function Apply(){
  const f=applyForm;const setF=setApplyForm;
  const set=(k,v)=>setF({...f,[k]:v});
  return <div className="panel"><h2>{L("طلب فتح حساب تاجر","Apply for a retailer account")}</h2>
   <label>{L("اسم الشركة / المحل","Company / shop name")}</label><input value={f.companyAr} onChange={e=>set("companyAr",e.target.value)}/>
   <label>{L("اسم المسؤول","Contact name")}</label><input value={f.contact} onChange={e=>set("contact",e.target.value)}/>
   <label>{L("المحافظة / المدينة","Governorate / city")}</label><input value={f.cityAr} onChange={e=>set("cityAr",e.target.value)}/>
   <label>{L("رقم الهاتف / واتساب","Phone / WhatsApp")}</label><input value={f.phone} onChange={e=>set("phone",e.target.value)} placeholder="01xxxxxxxxx"/>
   <label>{L("البريد الإلكتروني","Email")}</label><input type="email" value={f.email} onChange={e=>set("email",e.target.value)}/>
   <label>{L("حجم الطلبات المتوقع شهريا","Expected monthly volume")}</label><input value={f.volume} onChange={e=>set("volume",e.target.value)}/>
   <p className="muted">{L("بعد المراجعة يتم تعيين شريحة الأسعار وحد الائتمان وإرسال بيانات الدخول.","After review, a price tier and credit limit are assigned and login details sent.")}</p>
   <button className="btn" onClick={()=>{
     if(!f.companyAr||!f.email||!f.phone){setErr(L("املأ اسم الشركة والبريد والهاتف","Fill company, email and phone"));return;}
     upd(d=>{d.applications.unshift({id:"a"+Date.now(),companyAr:f.companyAr,companyEn:f.companyAr,contact:f.contact,cityAr:f.cityAr,cityEn:f.cityAr,phone:f.phone,email:f.email,volume:f.volume,status:"pending"});
      log(d,"New retailer application: "+f.companyAr);});
     go("landing");setMsg(L("تم استلام طلبك — سيتم مراجعته وتعيين شريحتك","Application received — it will be reviewed and tiered"));}}>{L("إرسال الطلب","Submit application")}</button>
  </div>;
 }
 function Login(){
  const email=loginEmail,setEmail=setLoginEmail,pw=loginPw,setPw=setLoginPw;
  return <div className="panel" style={{maxWidth:520,margin:"24px auto"}}><h2>{L("تسجيل الدخول","Login")}</h2>
   <label>{L("البريد الإلكتروني","Email")}</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="username"/>
   <label>{L("كلمة المرور","Password")}</label><input type="password" value={pw} onChange={e=>setPw(e.target.value)} autoComplete="current-password"/>
   <div className="row" style={{marginTop:14}}><button className="btn" onClick={()=>login(email.trim(),pw)}>{L("دخول","Sign in")}</button>
   <button className="btn ghost" onClick={()=>setMsg(L("رابط الاستعادة يُرسل بالبريد في النسخة الحقيقية (تجريبي)","Reset link is emailed in the real version (demo)"))}>{L("نسيت كلمة المرور؟","Forgot password?")}</button></div>
   <p className="muted small">{L("حسابات تجريبية في ملف README الخاص بمازن فقط.","Demo accounts are in Mazen's README cheat-sheet only.")}</p></div>;
 }
 function Dashboard(){
  const myOrders=db.orders.filter(o=>o.retailerId===me.id);
  const myQuotes=db.quotes.filter(q=>q.retailerId===me.id);
  return <div><div className="pagehead"><div className="row"><span className="avatar">{(ar?me.nameAr:me.nameEn).slice(0,1)}</span>
   <div><h2 style={{margin:0}}>{ar?me.nameAr:me.nameEn}</h2><span className="muted">{ar?me.cityAr:me.cityEn} · {L("شريحة","Tier")} {me.tier} (−{TIERS[me.tier]}%)</span></div></div>
   <button className="btn" onClick={()=>go("catalogue")}>{L("طلب جديد","New order")} ←</button></div>
   <div className="kpis">
    <div className="kpi"><span>{L("حد الائتمان","Credit limit")}</span><b>{fmt(me.creditLimit)} {L("ج","EGP")}</b>
     <div className="progress"><i style={{width:Math.min(100,Math.round(me.creditUsed/me.creditLimit*100))+"%"}}></i></div>
     <span className="sub">{L("المستخدم","Used")}: {fmt(me.creditUsed)} ({Math.round(me.creditUsed/me.creditLimit*100)}%)</span></div>
    <div className="kpi"><span>{L("طلبات جارية","Open orders")}</span><b>{myOrders.filter(o=>!["delivered","cancelled"].includes(o.status)).length}</b></div>
    <div className="kpi"><span>{L("عروض بانتظار قرارك","Quotes awaiting you")}</span><b>{myQuotes.filter(q=>q.status==="sent").length}</b></div>
    <div className="kpi"><span>{L("خصم شريحتك","Your tier discount")}</span><b>{TIERS[me.tier]}%</b></div>
   </div>
   {db.announcements.map((a,i)=><div className="warn" key={i}>📣 {ar?a.ar:a.en}</div>)}
   <div className="panel"><h3>{L("إعادة طلب سريعة — آخر ٣ طلبات","Quick reorder — last 3 orders")}</h3>
    {myOrders.slice(0,3).map(o=><div className="row between" key={o.id} style={{borderBottom:"1px solid #e2e8f2",padding:"8px 0"}}>
     <span><b>{o.number}</b> · {fmt(o.total)} {L("جنيه","EGP")} · <span className={statusBadge(o.status)}>{statusLabel(o.status)}</span></span>
     <button className="btn small" onClick={()=>reorder(o)}>🔁 {L("إعادة الطلب","Reorder")}</button></div>)}
   </div>
   <div className="panel"><h3>{L("عروض الأسعار","Quotes")}</h3>
    {myQuotes.map(q=><div className="row between" key={q.id} style={{padding:"6px 0"}}>
     <span><b>{q.number}</b> <span className={statusBadge(q.status)}>{statusLabel(q.status)}</span>
     {q.status==="sent"&&q.expiresInDays!==null&&<span className="muted"> · {L(`ينتهي خلال ${q.expiresInDays} يوم`,`expires in ${q.expiresInDays} days`)}</span>}</span>
     <button className="btn ghost small" onClick={()=>go("quote",{id:q.id})}>{L("عرض","View")}</button></div>)}
   </div></div>;
 }
 function Catalogue(){
  const q=catQ,setQ=setCatQ,cat=catCat,setCat=setCatCat,stock=catStock,setStock=setCatStock,sort=catSort,setSort=setCatSort;
  let list=db.products.filter(p=>p.active&&(cat==="all"||p.cat===cat));
  if(q)list=list.filter(p=>(p.nameAr+p.nameEn+p.sku).toLowerCase().includes(q.toLowerCase()));
  if(stock!=="all")list=list.filter(p=>p.variants.some(v=>stockState(v)===stock));
  list=[...list].sort((a,b)=>sort==="price"?tierPrice(a,a.variants[0],me.tier)-tierPrice(b,b.variants[0],me.tier):(ar?a.nameAr:b.nameEn).localeCompare(ar?b.nameAr:b.nameEn));
  return <div><h2>{L("كتالوج الجملة","Wholesale catalogue")} — {L("أسعار شريحة","Tier")} {me.tier}</h2>
   <div className="filters">
    <input placeholder={L("ابحث بالاسم أو الكود SKU","Search name or SKU")} value={q} onChange={e=>setQ(e.target.value)}/>
    <select value={cat} onChange={e=>setCat(e.target.value)}><option value="all">{L("كل الأقسام","All categories")}</option>{CATS.map(c=><option key={c.id} value={c.id}>{ar?c.ar:c.en}</option>)}</select>
    <select value={stock} onChange={e=>setStock(e.target.value)}><option value="all">{L("كل حالات المخزون","All stock states")}</option><option value="in">{L("متوفر","In stock")}</option><option value="low">{L("مخزون منخفض","Low stock")}</option><option value="out">{L("غير متوفر","Out of stock")}</option></select>
    <select value={sort} onChange={e=>setSort(e.target.value)}><option value="name">{L("ترتيب بالاسم","Sort by name")}</option><option value="price">{L("ترتيب بالسعر","Sort by price")}</option></select>
   </div>
   {list.length===0&&<div className="panel"><p>{L("لا نتائج — جرّب قسما آخر أو اطلب الصنف ضمن طلب تسعير.","No results — try another category or request the item in a quote.")}</p>
    <button className="btn" onClick={()=>go("boq")}>{L("طلب تسعير صنف غير مدرج","Request an unlisted item")}</button></div>}
   <div className="grid">{list.map(p=>{const v=p.variants[0];const st=stockState(v);
    return <div className="card" key={p.id}>
     <div className="visual" style={{background:`linear-gradient(145deg,${p.color},${p.color}cc 55%,#0d1b33)`}}><span className="vsku mono">{p.sku}</span><div className="box">{p.icon}</div><span className="vtag">{L("صورة تجريبية","Demo image")}</span></div>
     <div className="pad"><h3>{ar?p.nameAr:p.nameEn}</h3>
      <div className="meta-chips"><span>📦 {p.unitsPerCarton} {L("قطعة/كرتونة","units/carton")}</span><span>MOQ {p.moqCartons} {L("كرتونة","cartons")}</span><span>{L("شريحة","Tier")} {me.tier}</span></div>
      <p><span className="price">{fmt(tierPrice(p,v,me.tier))} {L("ج/كرتونة","EGP/carton")}</span>
      {TIERS[me.tier]>0&&<span className="old">{fmt(p.listPrice)}</span>}</p>
      <p><span className={st==="in"?"badge green":st==="low"?"badge amber":"badge"}>{st==="in"?L("متوفر","In stock"):st==="low"?L("مخزون منخفض","Low stock"):L("غير متوفر","Out of stock")}</span></p>
      <button className="btn dark" onClick={()=>go("product",{id:p.id})}>{L("التفاصيل والطلب","Details & order")}</button>
     </div></div>;})}
   </div></div>;
 }
 function Product({id}){
  const p=prod(id);const vi=prodFor===id?prodVi:0;const setVi=v=>{setProdFor(id);setProdVi(v);};const qty=prodFor===id&&prodQty!==null?prodQty:p.moqCartons;const setQty=v=>{setProdFor(id);setProdQty(v);};
  const v=p.variants[vi];const st=stockState(v);
  const price=tierPrice(p,v,me.tier,qty);
  return <div className="panel"><button className="btn ghost small noprint" onClick={()=>go("catalogue")}>← {L("الكتالوج","Catalogue")}</button>
   <div className="two" style={{marginTop:14}}>
    <div><div className="visual" style={{background:`linear-gradient(145deg,${p.color},${p.color}cc 55%,#0d1b33)`,height:230,borderRadius:16}}><span className="vsku mono">{v.sku}</span><div className="box" style={{width:118,height:96,fontSize:52}}>{p.icon}</div><span className="vtag">{L("صورة تجريبية","Demo image")}</span></div>
     <h2>{ar?p.nameAr:p.nameEn}</h2><p className="muted">{v.sku} · {L(`الكرتونة ${p.unitsPerCarton} قطعة`,`${p.unitsPerCarton} units per carton`)}</p>
     <div className="row">{p.variants.map((x,i)=><button key={x.id} className={"opt"+(i===vi?" on":"")} onClick={()=>setVi(i)}>{ar?x.labelAr:x.labelEn} · {stockState(x)==="out"?L("غير متوفر","out"):stockState(x)==="low"?L("منخفض","low"):L("متوفر","in stock")}</button>)}</div>
     <p><span className={st==="in"?"badge green":st==="low"?"badge amber":"badge"}>{st==="in"?L("متوفر","In stock"):st==="low"?L("مخزون منخفض","Low stock"):L("غير متوفر","Out of stock")}</span>
     <span className="muted"> {L("القاهرة","Cairo")}: {v.stock.cairo} · {L("الجيزة","Giza")}: {v.stock.giza} {L("كرتونة","cartons")}</span></p>
    </div>
    <div><h3>{L("سعر شريحتك","Your tier price")} ({me.tier})</h3>
     <p className="price">{fmt(price)} {L("جنيه / كرتونة","EGP / carton")} <span className="muted">({fmt(price/p.unitsPerCarton)} {L("ج/قطعة","EGP/unit")})</span></p>
     <div className="tablewrap"><table><thead><tr><th>{L("الكمية","Quantity")}</th><th>{L("سعر الكرتونة","Carton price")}</th></tr></thead>
      <tbody>{[1,10,25].map(q=><tr key={q}><td>{q}+ {L("كرتونة","cartons")}{q===10?" (−3%)":q===25?" (−5%)":""}</td><td>{fmt(tierPrice(p,v,me.tier,q))} {L("ج","EGP")}</td></tr>)}</tbody></table></div>
     <label>{L(`الكمية بالكراتين (حد أدنى ${p.moqCartons})`,`Quantity in cartons (MOQ ${p.moqCartons})`)}</label>
     <input className="qty" type="number" min="0" value={qty} onChange={e=>setQty(Number(e.target.value))}/>
     <span className="muted"> = {qty*p.unitsPerCarton} {L("قطعة","units")} · {L("الإجمالي","Total")} {fmt(price*qty)} {L("جنيه","EGP")}</span>
     <div className="row" style={{marginTop:14}}>
      <button className="btn" disabled={st==="out"} onClick={()=>{if(addToCart(p.id,v.id,qty))go("cart");}}>{L("أضف إلى السلة","Add to cart")}</button>
      <button className="btn ghost" onClick={()=>{createQuote("",[{pid:p.id,vid:v.id,sku:v.sku,descAr:p.nameAr+" — "+v.labelAr,descEn:p.nameEn+" — "+v.labelEn,qty,unitPrice:null,availability:"pending",alternative:""}]);}}>{L("أضف إلى طلب تسعير","Add to quote request")}</button>
     </div>
     {st==="out"&&<p className="err">{L("غير متوفر حاليا في المخزنين — اطلبه ضمن تسعير وسنقترح بديلا.","Out of stock in both warehouses — request it in a quote and we'll suggest an alternative.")}</p>}
    </div></div></div>;
 }

 function Cart(){
  const zone=cartZone,setZone=setCartZone,pay=cartPay,setPay=setCartPay,notes=cartNotes,setNotes=setCartNotes,tpl=cartTpl,setTpl=setCartTpl;
  const z=db.zones.find(x=>x.id===zone);
  const shortfall=Math.max(0,z.minOrder-cartSubtotal);
  const creditWarn=me.creditUsed+cartSubtotal>me.creditLimit;
  if(cartLines.length===0)return <div className="panel"><h2>{L("السلة فارغة","Cart is empty")}</h2>
   {db.templates.length>0&&<div><h3>{L("قوالب محفوظة","Saved templates")}</h3>{db.templates.map((t,i)=><div className="row between" key={i}><span>{t.name}</span>
    <button className="btn small" onClick={()=>{upd(d=>{d.cart=JSON.parse(JSON.stringify(t.items));});setMsg(L("تم تحميل القالب","Template loaded"));}}>{L("تحميل","Load")}</button></div>)}</div>}
   <button className="btn" onClick={()=>go("catalogue")}>{L("تصفح الكتالوج","Browse catalogue")}</button></div>;
  return <div><h2>{L("سلة الطلب","Order cart")}</h2>
   <div className="panel"><div className="tablewrap"><table>
    <thead><tr><th>{L("الصنف","Item")}</th><th>{L("كراتين","Cartons")}</th><th>{L("قطع","Units")}</th><th>{L("سعر الكرتونة","Carton price")}</th><th>{L("الإجمالي","Total")}</th><th></th></tr></thead>
    <tbody>{cartLines.map((l,i)=><tr key={i}>
     <td>{ar?l.p.nameAr:l.p.nameEn} — {ar?l.v.labelAr:l.v.labelEn}<div className="muted small">{l.v.sku} · MOQ {l.p.moqCartons}</div>
      {l.qtyCartons<l.p.moqCartons&&<div className="err small">{L(`أقل من الحد الأدنى ${l.p.moqCartons} كرتونة`,`Below MOQ ${l.p.moqCartons} cartons`)}</div>}
      {stockState(l.v)!=="in"&&<div className="err small">{stockState(l.v)==="out"?L("غير متوفر","Out of stock"):L("مخزون منخفض","Low stock")}</div>}</td>
     <td><input className="qty" type="number" min="0" value={l.qtyCartons} onChange={e=>setCartQty(i,Number(e.target.value))}/></td>
     <td><input className="qty" type="number" min="0" value={l.qtyCartons*l.p.unitsPerCarton} onChange={e=>setCartQty(i,Math.ceil(Number(e.target.value)/l.p.unitsPerCarton))}/></td>
     <td>{fmt(l.price)} {L("ج","EGP")}</td><td><b>{fmt(l.price*l.qtyCartons)}</b></td>
     <td><button className="btn ghost small" onClick={()=>setCartQty(i,0)}>✕</button></td></tr>)}</tbody></table></div>
    <p className="muted">{L("الأسعار تُعاد حسابها فوريا حسب شريحتك وكسر الكمية (١٠+ كراتين −٣٪، ٢٥+ −٥٪).","Prices recalculate live by your tier and qty breaks (10+ cartons −3%, 25+ −5%).")}</p>
    <div className="row"><input style={{maxWidth:260}} placeholder={L("اسم القالب — مثال: طلبية أسبوعية","Template name — e.g. Weekly order")} value={tpl} onChange={e=>setTpl(e.target.value)}/>
     <button className="btn ghost" onClick={()=>{if(!tpl){setErr(L("اكتب اسم القالب","Name the template"));return;}
      upd(d=>{d.templates.push({name:tpl,items:JSON.parse(JSON.stringify(d.cart))});});setMsg(L("تم حفظ القالب","Template saved"));}}>{L("حفظ كقالب","Save as template")}</button></div>
   </div>
   <div className="panel"><h3>{L("إتمام الطلب","Checkout")}</h3>
    <label>{L("منطقة التوصيل","Delivery zone")}</label>
    <select value={zone} onChange={e=>setZone(e.target.value)}>{db.zones.map(x=><option key={x.id} value={x.id}>{ar?x.nameAr:x.nameEn} — {L("رسوم","fee")} {fmt(x.fee)} {L("ج · حد أدنى","EGP · min")} {fmt(x.minOrder)}</option>)}</select>
    <label>{L("طريقة الدفع","Payment method")}</label>
    <select value={pay} onChange={e=>setPay(e.target.value)}>
     <option value="cod">{L("نقدا عند الاستلام","Cash on delivery")}</option>
     <option value="transfer">{L("تحويل بنكي","Bank transfer")}</option>
     <option value="credit">{L("آجل ضمن حد الائتمان","Credit terms")}</option></select>
    <label>{L("ملاحظات","Notes")}</label><textarea value={notes} onChange={e=>setNotes(e.target.value)}/>
    <p>{L("المجموع الفرعي","Subtotal")}: <b>{fmt(cartSubtotal)}</b> · {L("التوصيل","Delivery")}: <b>{fmt(z.fee)}</b> · {L("الإجمالي","Total")}: <b>{fmt(cartSubtotal+z.fee)} {L("جنيه","EGP")}</b></p>
    {shortfall>0&&<p className="err">{L(`ينقصك ${fmt(shortfall)} جنيه للوصول للحد الأدنى لمنطقتك (${fmt(z.minOrder)})`,`You are ${fmt(shortfall)} EGP below your zone minimum (${fmt(z.minOrder)})`)}</p>}
    {creditWarn&&<p className="warn">⚠ {L("هذا الطلب يتجاوز حد ائتمانك — سيحتاج موافقة المبيعات عند التأكيد.","This order exceeds your credit limit — sales approval will be required at confirmation.")}</p>}
    <button className="btn" onClick={()=>submitOrder(zone,pay,notes)}>{L("إرسال الطلب للتأكيد","Submit order for confirmation")}</button>
    <p className="muted small">{L("لا يتم حجز المخزون إلا بعد تأكيد المبيعات. سيصلك إشعار عند أي تعديل.","Stock is reserved only after sales confirmation. You are notified of any change.")}</p>
   </div></div>;
 }
 function OrderDetail({o}){
  const r=retailer(o.retailerId);
  return <div className="panel"><div className="row between"><h2>{o.number}</h2>
   <span className={statusBadge(o.status)}>{statusLabel(o.status)}</span></div>
   <p className="muted">{ar?r.nameAr:r.nameEn} · {o.zone} · {L("الدفع","Payment")}: {o.paymentMethod} / {o.paymentStatus}</p>
   <div className="tablewrap"><table><thead><tr><th>SKU</th><th>{L("الصنف","Item")}</th><th>{L("كراتين","Cartons")}</th><th>{L("سعر الكرتونة","Carton price")}</th><th>{L("الإجمالي","Total")}</th></tr></thead>
   <tbody>{o.lines.map((l,i)=><tr key={i}><td>{l.sku}</td><td>{ar?l.nameAr:l.nameEn}</td><td>{l.qtyCartons}</td><td>{fmt(l.unitCartonPrice)}</td><td>{fmt(l.qtyCartons*l.unitCartonPrice)}</td></tr>)}</tbody></table></div>
   <p>{L("المجموع الفرعي","Subtotal")} {fmt(o.subtotal)} + {L("توصيل","delivery")} {fmt(o.deliveryFee)} = <b>{fmt(o.total)} {L("جنيه","EGP")}</b></p>
   <div className="timeline">{["pending","confirmed","preparing","shipped","delivered"].map(s=>{
     const order=["pending","confirmed","preparing","shipped","delivered"];
     const done=o.status!=="cancelled"&&order.indexOf(s)<=order.indexOf(o.status);
     return <div key={s}>{done?"●":"○"} {statusLabel(s)}</div>;})}
    {o.status==="cancelled"&&<div className="err">● {statusLabel("cancelled")}</div>}</div>
   <div className="row noprint" style={{marginTop:12}}>
    <button className="btn ghost" onClick={()=>window.print()}>🖨 {L("طباعة / PDF","Print / PDF")}</button>
    {me&&o.retailerId===me.id&&<button className="btn" onClick={()=>reorder(o)}>🔁 {L("إعادة الطلب","Reorder")}</button>}
    {me&&o.status==="pending"&&o.retailerId===me.id&&<button className="btn ghost" onClick={()=>{setOrderStatus(o,"cancelled");go("orders");}}>{L("طلب إلغاء","Cancel order")}</button>}
   </div></div>;
 }
 function Orders(){
  const list=me?db.orders.filter(o=>o.retailerId===me.id):db.orders;
  return <div><h2>{L("طلباتي","My orders")}</h2>
   {list.map(o=><div className="panel" key={o.id}><div className="row between">
    <span><b>{o.number}</b> · {fmt(o.total)} {L("جنيه","EGP")} · {o.lines.length} {L("أصناف","lines")}</span>
    <span className={statusBadge(o.status)}>{statusLabel(o.status)}</span></div>
    <div className="row" style={{marginTop:8}}><button className="btn ghost small" onClick={()=>go("order",{id:o.id})}>{L("التفاصيل","Details")}</button>
    <button className="btn small" onClick={()=>reorder(o)}>🔁 {L("إعادة الطلب","Reorder")}</button></div></div>)}
  </div>;
 }
 function Boq(){
  const fileName=boqFile,setFileName=setBoqFile,lines=boqLines,setLines=setBoqLines;
  return <div className="panel"><h2>{L("طلب تسعير / جدول كميات BOQ","Quote request / BOQ")}</h2>
   <p className="muted">{L("ارفع جدول الكميات (Excel / PDF / صورة) أو اكتب الأصناف يدويا — حتى غير المدرجة في الكتالوج. في هذا النموذج التجريبي يُحفظ اسم الملف فقط.","Upload a bill of quantities (Excel / PDF / photo) or type lines manually — including unlisted items. In this demo only the file name is stored.")}</p>
   <label>{L("ملف جدول الكميات","BOQ file")}</label>
   <input type="file" accept=".xlsx,.xls,.csv,.pdf,.png,.jpg,.jpeg" onChange={e=>{
     const f=e.target.files[0];if(!f)return;
     if(f.size>10*1024*1024){setErr(L("الملف أكبر من ١٠ ميجا","File larger than 10MB"));return;}
     setFileName(f.name);setErr("");}}/>
   {fileName&&<p className="ok">📎 {fileName}</p>}
   <h3>{L("أصناف يدوية","Manual lines")}</h3>
   {lines.map((l,i)=><div className="row" key={i}>
    <input style={{flex:2}} placeholder={L("اسم الصنف أو الكود","Item name or code")} value={l.desc} onChange={e=>{const c=[...lines];c[i].desc=e.target.value;setLines(c);}}/>
    <input className="qty" type="number" min="1" value={l.qty} onChange={e=>{const c=[...lines];c[i].qty=Number(e.target.value);setLines(c);}}/>
    <span className="muted">{L("كرتونة","cartons")}</span></div>)}
   <div className="row" style={{marginTop:12}}>
    <button className="btn ghost" onClick={()=>setLines([...lines,{desc:"",qty:1}])}>+ {L("سطر","Line")}</button>
    <button className="btn" onClick={()=>{
      const manual=lines.filter(l=>l.desc.trim()).map(l=>({pid:null,vid:null,sku:"—",descAr:l.desc,descEn:l.desc,qty:l.qty,unitPrice:null,availability:"pending",alternative:""}));
      if(!fileName&&manual.length===0){setErr(L("ارفع ملفا أو اكتب صنفا واحدا على الأقل","Upload a file or add at least one line"));return;}
      if(fileName&&manual.length===0)manual.push({pid:null,vid:null,sku:"BOQ",descAr:"أصناف من ملف "+fileName,descEn:"Lines from file "+fileName,qty:1,unitPrice:null,availability:"pending",alternative:""});
      createQuote(fileName,manual);}}>{L("إرسال طلب التسعير","Send quote request")}</button>
   </div></div>;
 }
 function QuoteDetail({q}){
  const r=retailer(q.retailerId);
  const total=q.lines.filter(l=>l.availability==="available"&&l.unitPrice).reduce((s,l)=>s+l.qty*l.unitPrice,0);
  const expired=q.status==="expired"||(q.expiresInDays!==null&&q.expiresInDays<0);
  return <div className="panel"><div className="row between"><h2>{q.number} <span className="muted small">v{q.version}</span></h2>
   <span className={statusBadge(expired?"expired":q.status)}>{statusLabel(expired?"expired":q.status)}</span></div>
   <p className="muted">{ar?r.nameAr:r.nameEn}{q.fileName?" · 📎 "+q.fileName:""}
   {q.status==="sent"&&q.expiresInDays!==null&&<> · {L(`صالح ${q.expiresInDays} يوم أخرى`,`valid ${q.expiresInDays} more days`)}</>}</p>
   <div className="tablewrap"><table><thead><tr><th>SKU</th><th>{L("الصنف","Item")}</th><th>{L("الكمية","Qty")}</th><th>{L("سعر الكرتونة","Carton price")}</th><th>{L("التوفر","Availability")}</th><th>{L("الإجمالي","Total")}</th></tr></thead>
   <tbody>{q.lines.map((l,i)=><tr key={i}><td>{l.sku}</td><td>{ar?l.descAr:l.descEn}
     {l.availability==="unavailable"&&l.alternative&&<div className="muted small">{L("البديل المقترح","Suggested alternative")}: {l.alternative}</div>}</td>
    <td>{l.qty}</td><td>{l.unitPrice?fmt(l.unitPrice):"—"}</td>
    <td>{l.availability==="available"?<span className="badge green">{L("متوفر","Available")}</span>:l.availability==="unavailable"?<span className="badge">{L("غير متوفر","Unavailable")}</span>:<span className="badge amber">{L("قيد التسعير","Being priced")}</span>}</td>
    <td>{l.unitPrice&&l.availability==="available"?fmt(l.qty*l.unitPrice):"—"}</td></tr>)}</tbody></table></div>
   {total>0&&<p>{L("إجمالي الأصناف المتوفرة","Available lines total")}: <b>{fmt(total)} {L("جنيه","EGP")}</b></p>}
   {expired&&<p className="err">{L("انتهت صلاحية هذا العرض — اطلب تحديث الأسعار.","This quote has expired — request refreshed pricing.")}</p>}
   <div className="row noprint" style={{marginTop:12}}>
    <button className="btn ghost" onClick={()=>window.print()}>🖨 {L("طباعة / PDF","Print / PDF")}</button>
    {me&&q.status==="sent"&&!expired&&<>
     <button className="btn" onClick={()=>acceptQuote(q)}>{L("قبول العرض وتحويله لطلب","Accept & convert to order")}</button>
     <button className="btn ghost" onClick={()=>{upd(d=>{d.quotes.find(x=>x.id===q.id).status="revision";log(d,q.number+" revision requested");});setMsg(L("تم طلب تعديل العرض","Revision requested"));}}>{L("طلب تعديل","Request revision")}</button>
     <button className="btn ghost" onClick={()=>{upd(d=>{d.quotes.find(x=>x.id===q.id).status="rejected";log(d,q.number+" rejected");});go("quotes");}}>{L("رفض","Reject")}</button></>}
   </div></div>;
 }
 function Quotes(){
  const list=me?db.quotes.filter(q=>q.retailerId===me.id):db.quotes;
  return <div><div className="row between"><h2>{L("عروض الأسعار","Quotes")}</h2>
   {me&&<button className="btn" onClick={()=>go("boq")}>+ {L("طلب تسعير / BOQ","Quote / BOQ request")}</button>}</div>
   {list.map(q=><div className="panel" key={q.id}><div className="row between">
    <span><b>{q.number}</b> · {q.lines.length} {L("أصناف","lines")}{q.fileName?" · 📎 "+q.fileName:""}</span>
    <span className={statusBadge(q.status)}>{statusLabel(q.status)}</span></div>
    <button className="btn ghost small" style={{marginTop:8}} onClick={()=>go("quote",{id:q.id})}>{L("التفاصيل","Details")}</button></div>)}
  </div>;
 }

 function Admin(){
  const tab=adminTab,setTab=setAdminTab;
  const pendingOrders=db.orders.filter(o=>o.status==="pending");
  const expiring=db.quotes.filter(q=>q.status==="sent"&&q.expiresInDays!==null&&q.expiresInDays<=3);
  const lowStock=db.products.flatMap(p=>p.variants.filter(v=>stockState(v)!=="in").map(v=>({p,v})));
  const topRetailers=[...db.retailers].map(r=>({r,total:db.orders.filter(o=>o.retailerId===r.id&&o.status!=="cancelled").reduce((s,o)=>s+o.total,0)}))
   .sort((a,b)=>b.total-a.total).slice(0,5);
  const tabs=[["dashboard",L("لوحة المتابعة","Dashboard")],["applications",L("طلبات التجار","Applications")+" ("+db.applications.filter(a=>a.status==="pending").length+")"],
   ["retailers",L("التجار والشرائح","Retailers & tiers")],["products",L("الأصناف والأسعار","Products & prices")],
   ["stock",L("المخزون","Stock")],["orders",L("الطلبات","Orders")+" ("+pendingOrders.length+")"],
   ["quotes",L("تسعير العروض","Quote pricing")],["zones",L("مناطق التوصيل","Delivery zones")],
   ["reports",L("تقارير","Reports")],["activity",L("سجل النشاط","Activity log")]];
  return <div><h2>{L("إدارة النور للجملة","Al-Noor admin")} — {role}</h2>
   <div className="tabs">{tabs.map(t=><button key={t[0]} className={"chip"+(tab===t[0]?" on":"")} onClick={()=>setTab(t[0])}>{t[1]}</button>)}</div>

   {tab==="dashboard"&&<div>
    <div className="kpis">
     <div className="kpi"><span>{L("طلبات بانتظار التأكيد","Pending orders")}</span><b>{pendingOrders.length}</b></div>
     <div className="kpi"><span>{L("عروض تنتهي قريبا","Expiring quotes")}</span><b>{expiring.length}</b></div>
     <div className="kpi"><span>{L("أصناف منخفضة/منتهية","Low/out of stock")}</span><b>{lowStock.length}</b></div>
     <div className="kpi"><span>{L("طلبات تجار جديدة","New applications")}</span><b>{db.applications.filter(a=>a.status==="pending").length}</b></div>
     {role!=="warehouse"&&<div className="kpi"><span>{L("قيمة طلبات مؤكدة","Confirmed order value")}</span><b>{fmt(db.orders.filter(o=>["confirmed","preparing","shipped","delivered"].includes(o.status)).reduce((s,o)=>s+o.total,0))}</b></div>}
    </div>
    <div className="panel"><div className="row between"><h3 style={{margin:0}}>{L("قيمة الطلبات حسب القسم","Order value by category")}</h3>
     <span className="muted small">{L("بيانات تجريبية","Demo data")}</span></div>
     {(()=>{const rows=CATS.map(c=>({c,total:db.orders.filter(o=>o.status!=="cancelled").flatMap(o=>o.lines).filter(l=>l.pid&&prod(l.pid)&&prod(l.pid).cat===c.id).reduce((s,l)=>s+l.qtyCartons*l.unitCartonPrice,0)}));
      const mx=Math.max(...rows.map(r=>r.total),1);
      return rows.map(r=><div key={r.c.id} style={{margin:"12px 0"}}><div className="row between"><span>{r.c.icon} {ar?r.c.ar:r.c.en}</span>
       <b>{role==="warehouse"?"—":fmt(r.total)+" "+L("ج","EGP")}</b></div>
       <div className="progress cyan"><i style={{width:Math.round(r.total/mx*100)+"%",background:r.c.color}}></i></div></div>);})()}
    </div>
    <div className="two">
     <div className="panel"><h3>{L("أعلى التجار طلبا","Top retailers")}</h3>
      {topRetailers.map(x=><div className="row between" key={x.r.id}><span>{ar?x.r.nameAr:x.r.nameEn} ({x.r.tier})</span><b>{role==="warehouse"?"—":fmt(x.total)+" "+L("ج","EGP")}</b></div>)}</div>
     <div className="panel"><h3>{L("تنبيهات مخزون","Stock alerts")}</h3>
      {lowStock.slice(0,8).map((x,i)=><div className="row between" key={i}><span>{x.v.sku} {ar?x.p.nameAr:x.p.nameEn}</span>
       <span className={stockState(x.v)==="out"?"badge":"badge amber"}>{stockState(x.v)==="out"?L("غير متوفر","Out"):L("منخفض","Low")} ({stockTotal(x.v)})</span></div>)}</div>
    </div>
    <div className="panel"><h3>{L("إشعارات (سجل تجريبي — لا تُرسل فعليا)","Notifications (demo log — not actually sent)")}</h3>
     {db.notifications.slice(0,6).map((n,i)=><p className="muted" key={i}>• {n.text}</p>)}</div>
   </div>}

   {tab==="applications"&&<div>
    {db.applications.map(a=><div className="panel" key={a.id}>
     <div className="row between"><b>{ar?a.companyAr:a.companyEn}</b><span className={a.status==="pending"?"badge amber":"badge green"}>{a.status}</span></div>
     <p className="muted">{a.contact} · {ar?a.cityAr:a.cityEn} · {a.phone} · {a.email} · {L("حجم متوقع","Expected volume")}: {a.volume}</p>
     {a.status==="pending"&&role!=="warehouse"&&<div className="row">
      <select style={{maxWidth:140}} value={appTier} onChange={e=>setAppTier(e.target.value)}><option value="A">Tier A −12%</option><option value="B">Tier B −8%</option><option value="C">Tier C list</option></select>
      <input style={{maxWidth:180}} type="number" value={appCredit} onChange={e=>setAppCredit(e.target.value)} placeholder={L("حد الائتمان","Credit limit")}/>
      <button className="btn" onClick={()=>approveApplication(a,appTier,appCredit)}>{L("اعتماد وتعيين شريحة","Approve & assign tier")}</button>
      <button className="btn ghost" onClick={()=>{upd(d=>{d.applications.find(x=>x.id===a.id).status="rejected";log(d,"Application rejected: "+a.companyEn);});}}>{L("رفض","Reject")}</button>
     </div>}</div>)}
   </div>}

   {tab==="retailers"&&<div className="panel"><div className="tablewrap"><table>
    <thead><tr><th>{L("التاجر","Retailer")}</th><th>{L("المدينة","City")}</th><th>{L("الشريحة","Tier")}</th><th>{L("حد الائتمان","Credit limit")}</th><th>{L("المستخدم","Used")}</th><th>{L("الحالة","Status")}</th></tr></thead>
    <tbody>{db.retailers.map(r=><tr key={r.id}><td>{ar?r.nameAr:r.nameEn}<div className="muted small">{r.email}</div></td><td>{ar?r.cityAr:r.cityEn}</td>
     <td>{role==="owner"?<select value={r.tier} onChange={e=>{const t=e.target.value;upd(d=>{const x=d.retailers.find(y=>y.id===r.id);log(d,"Tier "+x.nameEn+" "+x.tier+" → "+t);x.tier=t;});setMsg(L("تم تغيير الشريحة — تسري على الطلبات الجديدة","Tier changed — applies to new orders"));}}>
       <option>A</option><option>B</option><option>C</option></select>:r.tier}</td>
     <td>{role==="warehouse"?"—":fmt(r.creditLimit)}</td><td>{role==="warehouse"?"—":fmt(r.creditUsed)}</td>
     <td><span className="badge green">{r.status}</span></td></tr>)}</tbody></table></div>
    <p className="muted small">{L("تغيير الشريحة للمالك فقط ويُسجل في سجل النشاط. دور المخزن لا يرى الأسعار أو الائتمان.","Tier changes are owner-only and audit-logged. Warehouse role sees no prices or credit.")}</p></div>}

   {tab==="products"&&<div className="panel"><div className="tablewrap"><table>
    <thead><tr><th>SKU</th><th>{L("الصنف","Product")}</th><th>{L("قطع/كرتونة","Units/carton")}</th><th>MOQ</th><th>{L("سعر القائمة/كرتونة","List price/carton")}</th><th>A / B / C</th></tr></thead>
    <tbody>{db.products.map(p=><tr key={p.id}><td>{p.sku}</td><td>{ar?p.nameAr:p.nameEn}</td><td>{p.unitsPerCarton}</td><td>{p.moqCartons}</td>
     <td>{role==="owner"?<input className="qty" type="number" defaultValue={p.listPrice} onBlur={e=>{const val=Number(e.target.value);
       if(val>0&&val!==p.listPrice){upd(d=>{const x=d.products.find(y=>y.id===p.id);log(d,"Price "+p.sku+" "+x.listPrice+" → "+val);x.listPrice=val;});setMsg(L("تم تحديث السعر","Price updated"));}}}/>
       :role==="warehouse"?"—":fmt(p.listPrice)}</td>
     <td>{role==="warehouse"?"—":["A","B","C"].map(t=>fmt(tierPrice(p,p.variants[0],t))).join(" / ")}</td></tr>)}</tbody></table></div></div>}

   {tab==="stock"&&<div className="panel"><div className="tablewrap"><table>
    <thead><tr><th>SKU</th><th>{L("الصنف","Product")}</th><th>{L("القاهرة","Cairo")}</th><th>{L("الجيزة","Giza")}</th><th>{L("الحالة","State")}</th></tr></thead>
    <tbody>{db.products.flatMap(p=>p.variants.map(v=><tr key={v.id}><td>{v.sku}</td><td>{ar?p.nameAr:p.nameEn} — {ar?v.labelAr:v.labelEn}</td>
     {["cairo","giza"].map(w=><td key={w}><input className="qty" type="number" min="0" defaultValue={v.stock[w]}
       onBlur={e=>{const val=Math.max(0,Number(e.target.value));if(val!==v.stock[w]){
        upd(d=>{const x=d.products.find(y=>y.id===p.id).variants.find(y=>y.id===v.id);
         log(d,"Stock "+v.sku+" "+w+" "+x.stock[w]+" → "+val);x.stock[w]=val;});
        setMsg(L("تم تحديث المخزون — يظهر فورا للتاجر","Stock updated — retailer sees it immediately"));}}}/></td>)}
     <td><span className={stockState(v)==="in"?"badge green":stockState(v)==="low"?"badge amber":"badge"}>{stockState(v)}</span></td></tr>))}</tbody></table></div></div>}

   {tab==="orders"&&<div>
    {db.orders.map(o=>{const r=retailer(o.retailerId);return <div className="panel" key={o.id}>
     <div className="row between"><span><b>{o.number}</b> · {ar?r.nameAr:r.nameEn} · {role==="warehouse"?"":fmt(o.total)+" "+L("جنيه","EGP")+" · "}{o.lines.length} {L("أصناف","lines")}</span>
      <span className={statusBadge(o.status)}>{statusLabel(o.status)}</span></div>
     <div className="row" style={{marginTop:8}}>
      <button className="btn ghost small" onClick={()=>go("order",{id:o.id})}>{L("التفاصيل / طباعة","Details / print")}</button>
      {o.status==="pending"&&role!=="warehouse"&&<button className="btn small" onClick={()=>setOrderStatus(o,"confirmed")}>{L("تأكيد وحجز مخزون","Confirm & reserve stock")}</button>}
      {o.status==="confirmed"&&<button className="btn small" onClick={()=>setOrderStatus(o,"preparing")}>{L("بدء التجهيز","Start preparing")}</button>}
      {o.status==="preparing"&&<button className="btn small" onClick={()=>setOrderStatus(o,"shipped")}>{L("تم الشحن","Mark shipped")}</button>}
      {o.status==="shipped"&&role!=="warehouse"&&<button className="btn small" onClick={()=>setOrderStatus(o,"delivered")}>{L("تم التسليم","Mark delivered")}</button>}
      {!["delivered","cancelled"].includes(o.status)&&role==="owner"&&<button className="btn ghost small" onClick={()=>setOrderStatus(o,"cancelled")}>{L("إلغاء","Cancel")}</button>}
      {role!=="warehouse"&&<select style={{maxWidth:170}} value={o.paymentStatus} onChange={e=>{const s=e.target.value;upd(d=>{d.orders.find(x=>x.id===o.id).paymentStatus=s;log(d,o.number+" payment → "+s);});}}>
       <option value="unpaid">{L("غير مدفوع","Unpaid")}</option><option value="partial">{L("مدفوع جزئيا","Partial")}</option><option value="paid">{L("مدفوع","Paid")}</option></select>}
     </div></div>;})}
   </div>}

   {tab==="quotes"&&<div>
    {db.quotes.map(q=>{const r=retailer(q.retailerId);return <div className="panel" key={q.id}>
     <div className="row between"><span><b>{q.number}</b> · {ar?r.nameAr:r.nameEn} ({r.tier}){q.fileName?" · 📎 "+q.fileName:""}</span>
      <span className={statusBadge(q.status)}>{statusLabel(q.status)}</span></div>
     <div className="tablewrap"><table><thead><tr><th>{L("الصنف","Item")}</th><th>{L("الكمية","Qty")}</th><th>{L("سعر الكرتونة","Carton price")}</th><th>{L("التوفر","Availability")}</th><th>{L("بديل","Alternative")}</th></tr></thead>
     <tbody>{q.lines.map((l,i)=>{const key=q.id+"-"+i;const ed=priceEdits[key]||{};
       return <tr key={i}><td>{ar?l.descAr:l.descEn}<div className="muted small">{l.sku}</div></td><td>{l.qty}</td>
       <td><input className="qty" type="number" placeholder="0" value={ed.price!==undefined?ed.price:(l.unitPrice||"")}
         onChange={e=>setPriceEdits({...priceEdits,[key]:{...ed,price:e.target.value}})}/></td>
       <td><select value={ed.availability||l.availability} onChange={e=>setPriceEdits({...priceEdits,[key]:{...ed,availability:e.target.value}})}>
         <option value="pending">{L("قيد التسعير","Pending")}</option><option value="available">{L("متوفر","Available")}</option><option value="unavailable">{L("غير متوفر","Unavailable")}</option></select></td>
       <td><input placeholder={L("بديل مقترح","Alternative")} value={ed.alternative!==undefined?ed.alternative:(l.alternative||"")}
         onChange={e=>setPriceEdits({...priceEdits,[key]:{...ed,alternative:e.target.value}})}/></td></tr>;})}</tbody></table></div>
     {role!=="warehouse"&&["requested","revision"].includes(q.status)&&<button className="btn" style={{marginTop:10}} onClick={()=>{
       upd(d=>{const qq=d.quotes.find(x=>x.id===q.id);
        qq.lines=qq.lines.map((l,i)=>{const ed=priceEdits[q.id+"-"+i]||{};
         return {...l,unitPrice:ed.price!==undefined&&ed.price!==""?Number(ed.price):l.unitPrice,
          availability:ed.availability||l.availability,alternative:ed.alternative!==undefined?ed.alternative:l.alternative};});
        qq.status="sent";qq.expiresInDays=7;qq.version=(qq.version||1)+(q.status==="revision"?1:0);
        notify(d,qq.number+" quote sent, valid 7 days (demo log)");log(d,"Quote "+qq.number+" priced & sent by "+role);});
       setMsg(L("تم إرسال عرض السعر — صالح ٧ أيام","Quote sent — valid 7 days"));}}>
       {L("تسعير وإرسال العرض (صلاحية ٧ أيام)","Price & send quote (7-day validity)")}</button>}
    </div>;})}
   </div>}

   {tab==="zones"&&<div className="panel"><div className="tablewrap"><table>
    <thead><tr><th>{L("المنطقة","Zone")}</th><th>{L("رسوم التوصيل","Delivery fee")}</th><th>{L("الحد الأدنى للطلب","Minimum order")}</th></tr></thead>
    <tbody>{db.zones.map(z=><tr key={z.id}><td>{ar?z.nameAr:z.nameEn}</td>
     <td>{role==="owner"?<input className="qty" type="number" defaultValue={z.fee} onBlur={e=>{const val=Number(e.target.value);upd(d=>{d.zones.find(x=>x.id===z.id).fee=val;log(d,"Zone fee "+z.nameEn+" → "+val);});}}/>:fmt(z.fee)}</td>
     <td>{role==="owner"?<input className="qty" type="number" defaultValue={z.minOrder} onBlur={e=>{const val=Number(e.target.value);upd(d=>{d.zones.find(x=>x.id===z.id).minOrder=val;log(d,"Zone min "+z.nameEn+" → "+val);});}}/>:fmt(z.minOrder)}</td></tr>)}</tbody></table></div></div>}

   {tab==="reports"&&<div className="two">
    <div className="panel"><h3>{L("المبيعات حسب القسم","Sales by category")}</h3>
     {CATS.map(c=>{const total=db.orders.filter(o=>o.status!=="cancelled").flatMap(o=>o.lines)
       .filter(l=>l.pid&&prod(l.pid)&&prod(l.pid).cat===c.id).reduce((s,l)=>s+l.qtyCartons*l.unitCartonPrice,0);
      return <div className="row between" key={c.id}><span>{c.icon} {ar?c.ar:c.en}</span><b>{role==="warehouse"?"—":fmt(total)+" "+L("ج","EGP")}</b></div>;})}</div>
    <div className="panel"><h3>{L("تحويل عروض الأسعار","Quote conversion")}</h3>
     <p>{L("إجمالي العروض","Total quotes")}: <b>{db.quotes.length}</b></p>
     <p>{L("مقبولة","Accepted")}: <b>{db.quotes.filter(q=>q.status==="accepted").length}</b></p>
     <p>{L("منتهية","Expired")}: <b>{db.quotes.filter(q=>q.status==="expired").length}</b></p>
     <p>{L("بانتظار التسعير","Awaiting pricing")}: <b>{db.quotes.filter(q=>q.status==="requested").length}</b></p>
     <p className="muted small">{L("تصدير CSV/PDF في النسخة الحقيقية.","CSV/PDF export in the real version.")}</p></div>
   </div>}

   {tab==="activity"&&<div className="panel">
    {db.activity.slice(0,30).map((a,i)=><p className="muted" key={i}>• {a.text} <span className="small">({a.when})</span></p>)}
    {role==="owner"&&<button className="btn ghost" onClick={()=>{localStorage.removeItem(KEY);setDb(makeSeed());go("landing");setMsg(L("تمت إعادة تعيين البيانات التجريبية","Demo data reset"));}}>{L("إعادة تعيين البيانات التجريبية","Reset demo seed")}</button>}
   </div>}
  </div>;
 }

 const navItems=me?[["dashboard",L("لوحتي","Dashboard")],["catalogue",L("الكتالوج","Catalogue")],["cart",L("السلة","Cart")+(db.cart.length?" ("+db.cart.length+")":"")],
   ["orders",L("طلباتي","Orders")],["quotes",L("عروض الأسعار","Quotes")],["boq",L("طلب تسعير BOQ","BOQ quote")]]
  :isAdmin?[["admin",L("الإدارة","Admin")]]
  :[["landing",L("الرئيسية","Home")],["apply",L("فتح حساب","Apply")],["login",L("دخول","Login")]];
 return <div>
  <div className="ribbon">{L("نموذج تجريبي D1 — بيانات وهمية بالكامل، ليست منتجات أو أسعار أي شركة حقيقية","D1 demo — fully fictional data, not any real company's products or prices")}</div>
  <header className="top"><div className="topin">
   <div className="brand"><span className="logo">📦</span><span>{L("النور لتوزيع الجملة","Al-Noor Wholesale")}<small>WHOLESALE PORTAL · D1 DEMO</small></span></div>
   <nav className="nav">
    {navItems.map(n=><button key={n[0]} className={view.name===n[0]?"on":""} onClick={()=>go(n[0])}>{n[1]}</button>)}
    <button className="langbtn" onClick={()=>setLang(ar?"en":"ar")}>{ar?"EN":"عربي"}</button>
    {session&&<button onClick={logout}>{L("خروج","Logout")}{me?" · "+me.tier:isAdmin?" · "+role:""}</button>}
   </nav></div></header>
  <main className="wrap">
   {msg&&<div className="toast noprint"><span>✅ {msg}</span><button className="btn ghost small" onClick={()=>setMsg("")}>✕</button></div>}
   {err&&<div className="warn noprint">⚠ <span className="err">{err}</span> <button className="btn ghost small" onClick={()=>setErr("")}>✕</button></div>}
   {view.name==="landing"&&<Landing/>}
   {view.name==="apply"&&<Apply/>}
   {view.name==="login"&&<Login/>}
   {view.name==="dashboard"&&me&&<Dashboard/>}
   {view.name==="catalogue"&&me&&<Catalogue/>}
   {view.name==="product"&&me&&<Product id={view.id}/>}
   {view.name==="cart"&&me&&<Cart/>}
   {view.name==="orders"&&me&&<Orders/>}
   {view.name==="order"&&(me||isAdmin)&&<OrderDetail o={db.orders.find(o=>o.id===view.id)}/>}
   {view.name==="quotes"&&me&&<Quotes/>}
   {view.name==="quote"&&(me||isAdmin)&&<QuoteDetail q={db.quotes.find(q=>q.id===view.id)}/>}
   {view.name==="boq"&&me&&<Boq/>}
   {view.name==="admin"&&isAdmin&&<Admin/>}
   {((view.name==="dashboard"||view.name==="catalogue"||view.name==="cart"||view.name==="orders"||view.name==="quotes"||view.name==="boq")&&!me)&&<Login/>}
   {view.name==="admin"&&!isAdmin&&<Login/>}
   <footer className="footer muted small">{L("النور لتوزيع الجملة — اسم وبيانات وهمية لنموذج تجريبي. الأسعار داخل الحسابات فقط.","Al-Noor Wholesale — fictional name and data for a demo. Prices inside accounts only.")}</footer>
  </main>
  {me&&db.cart.length>0&&view.name!=="cart"&&<div className="stickybar"><span>{db.cart.length} {L("أصناف في السلة","items in cart")} · {fmt(cartSubtotal)} {L("جنيه","EGP")}</span>
   <button onClick={()=>go("cart")}>{L("إتمام الطلب","Checkout")}</button></div>}
 </div>;
}
