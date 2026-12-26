"use strict";
// Each line defines a group of related items, an illustration and the editable second line.
const shelves={
 "Kitchen":[
 ["coffee","Roasted {date}","Espresso|Decaf|Cold brew|House coffee"],
 ["leaf","Opened {date}","Green tea|Peppermint tea|Chai|Oolong"],
 ["wheat","PANTRY","Bread flour|Rice flour|Rolled oats|Jasmine rice|Cornmeal|Couscous|Breadcrumbs"],
 ["flame","Spice rack","Cayenne|Cumin|Chili flakes|Curry powder|Black pepper|Cinnamon"],
 ["sprout","Dried herbs","Basil|Oregano|Thyme|Rosemary|Dill"],
 ["snowflake","Frozen {date}","Vegetable stock|Chicken stock|Tomato sauce|Pizza dough|Fruit mix|Soup portions"],
 ["utensils","Prepared {date}","Meal prep|Leftovers|Overnight oats|Lunch box|Salad dressing"]],
 "Studio gear":[
 ["camera","CAMERA {n}","Body cap|Memory cards|Card reader|Lens hood|Filter wallet|Camera cage|Tripod plate"],
 ["cable","LINE {n}","HDMI out|SDI feed|USB-C data|USB power|XLR audio|Ethernet|Monitor return|Timecode"],
 ["battery","SET {n}","Charged cells|Needs charging|Drone batteries|Power bank|V-mount"],
 ["mic","CHANNEL {n}","Boom mic|Lav mic|Wireless RX|Audio recorder|Headphones"],
 ["film","SHOOT {date}","A roll|B roll|Interviews|Drone footage|Audio masters|Project archive|Do not format"],
 ["plane","FLIGHT KIT {n}","Propellers|FPV goggles|Flight controller|Drone charger|Landing pad"]],
 "Workshop":[
 ["wrench","SIZE {n}","Sockets|Hex keys|Torx bits|Combination wrench|Ratchet set|Driver bits"],
 ["hammer","Parts bin {n}","Wood screws|Drywall screws|Washers|Lock nuts|Rivets|Hinges|Wall anchors|Brackets"],
 ["zap","ELECTRICAL","LED strips|Fuses|Heat shrink|Solder|Connectors|Wire nuts|Test leads|Cable ties"],
 ["paintbrush","Opened {date}","Primer|Stain|Clear coat|Wood glue|Touch-up paint"]],
 "Home":[
 ["house","BOX {n}","Bedroom|Bathroom|Kitchen box|Basement|Garage|Attic|Living room|Office box|Laundry room"],
 ["shirt","STORAGE","Winter gear|Rain gear|Scarves|Gloves|Kids clothes|Bedding|Towels"],
 ["key","KEY {n}","Front door|Back door|Mailbox|Garage door|Shed|Spare key"],
 ["paw-print","Refilled {date}","Cat food|Dog food|Bird seed|Fish food|Pet supplies"]],
 "Office":[
 ["folder","{date}","Invoices|Contracts|Tax records|Warranty files|Bank statements|Manuals|Insurance|Client files|Incoming mail|Paid bills"],
 ["archive","ARCHIVE {n}","Photos|Negatives|Personal records|Project files|Reference material|Research notes"],
 ["paperclip","SUPPLIES","Staples|Pens|Envelopes|Business cards|Binder clips|Sticky notes|Labels"]],
 "Garden":[
 ["sprout","Sown {date}","Cherry tomato|Beefsteak tomato|Bell pepper|Jalapeño|Cucumber|Lettuce|Spinach|Carrots|Snap peas|Zucchini|Radish"],
 ["flower-2","Planted {date}","Lavender|Marigold|Sunflower|Dahlia|Rose|Zinnia|Petunia|Cosmos"],
 ["leaf","Cutting {n}","Pothos|Monstera|Spider plant|Aloe|Mint|Sage"]],
 "Gifts":[
 ["gift","For {name}","Happy holidays|Welcome home|Just for you|Congratulations|Best wishes|Get well soon|Thank you!|Happy anniversary"],
 ["heart","With love","Baby shower|Bridal shower|Engagement|Family reunion|Graduation|Housewarming"],
 ["scissors","Made {date}","Hand sewn|Hand poured|Hand knitted|Hand painted|Handcrafted soap|Handmade candle"]],
 "Travel":[
 ["luggage","Bag {n}","Carry-on|Checked luggage|Day pack|Toiletries|Travel documents|Packing cube|Laundry bag"],
 ["tent","KIT {n}","Camp kitchen|Tent stakes|Sleeping gear|Rain cover|Water filter|Camp lights|Fire starter"],
 ["car","VEHICLE {n}","Emergency kit|Tire tools|Jump cables|Road kit|Glove box|Spare parts"]],
 "Inventory":[
 ["package","ID {n}","New stock|Returns|Ready to ship|Pending pickup|Open box|Back order|Sample stock|Damaged item"],
 ["clipboard-check","Checked {date}","Inspection|Cleaned|Repaired|Calibrated|Checked in|Checked out|Quality check"],
 ["triangle-alert","","Fragile|Handle with care|Keep dry|This side up|Do not stack|Do not bend|Out of service|Do not use"]],
 "Crafts":[
 ["scissors","KIT {n}","Sewing needles|Cotton thread|Embroidery floss|Buttons|Ribbon|Fabric scraps|Knitting tools|Beads"],
 ["palette","COLOR {n}","Watercolors|Acrylic paint|Pigment powder|Pastels|Ink pads|Markers|Vinyl rolls|Glitter"]],
 "School":[
 ["book","{name}","Math|Science|Geography|History|Reading|Art class|Music class|Homework|Pencil case|Library books"]],
};
const cannabisSets=[
 ["Flower","jar","{weight}","Indoor flower|Outdoor flower|Greenhouse flower|Whole flower|Small buds|Ground flower|Trim|Reserve flower|Hemp flower|Mixed flower"],
 ["Storage","tin","{lot}","Glass jar|Travel tin|Stash box|Storage bin|Display jar|Archive sample|Backup jar|Sealed pouch|Personal stash"],
 ["Extract","drop","{weight}","Live resin|Cured resin|Live rosin|Hash rosin|Kief|Wax|Shatter|Crumble|Budder|Diamonds|Distillate|Dry sift|Bubble hash"],
 ["Edible","pouch","{lot}","Fruit chews|Hard candy|Chocolates|Brownies|Cookies|Mints|Lozenges|Honey|Beverage|Soft gels"],
 ["Topical","bottle","{lot}","Balm|Salve|Lotion|Body oil|Roll-on|Cream|CBD oil|Hemp oil"],
 ["Rolls","ticket","{weight}","Pre-roll pack|Single roll|Mini rolls|Infused roll|Cone|Hemp wrap|Multipack"],
 ["Vape","hexagon","{lot}","Vape pod|Vape pen|Refill cartridge|Disposable vape|Resin cartridge|Rosin cartridge"],
 ["Records","shield","{harvest}","Harvest lot|Harvest sample|Flower sample|Source batch|Archive lot|Plant record"],
 ["Botanical","pot","{n}","Seed lot|Clone tag|Plant ID|Mother plant|Seedling tray|Cultivar sample|Phenotype|Garden row"],
 ["Profile","seal","{terps}","Terpene notes|Aroma profile|Flavor notes|Cultivar notes"],
];
function extendPresets(){
  const looks=[
    ["Studio","Round","Left","Center"],["Oswald","Square","Right","Left"],
    ["Bitter","None","Left","Left"],["BarlowCondensed","Dashed","Right","Center"],
    ["ArchivoBlack","Round","Left","Center"],["RobotoSlab","Square","Left","Center"],
    ["SairaCondensed","Double","Right","Center"],["SpaceMono","None","Left","Center"]];
  function preset(group,name,headline,detail,symbol){
    const [face,border,side,align]=looks[starters.length%looks.length];
    const v={face,border,side,align,headline,detail,symbol,length:group==="Cannabis"?72:60};
    if(detail.includes("{name}"))v.rows="Guest";
    if(!icons[symbol])throw Error("Unknown preset graphic "+symbol);
    starters.push([name,v,group]);
  }
  for(const [group,sets] of Object.entries(shelves))
    for(const [symbol,detail,items] of sets)
      for(const name of items.split("|"))preset(group,name,name.toUpperCase(),detail,symbol);
  for(const [section,shape,token,items] of cannabisSets)
    items.split("|").forEach((name,i)=>{
      const prefix=token==="{lot}"?"Lot ":token==="{n}"?"#":"";
      preset("Cannabis",section+" • "+name,"{strain}",name+"   /   "+prefix+token,"cannabis-"+shape+"-"+styles[i%styles.length]);
    });
  for(const [label,code,type] of [["Equipment","EQ-{n}","Barcode"],["Shelf","SH-{n}","Barcode"],["Bin","BIN-{n}","QR"],["Location","LOC-{n}","QR"],["Asset","A-{n}","QR"],["Order","ORD-{n}","Barcode"]])
    starters.push([label+" "+type,{headline:label.toUpperCase(),detail:code,type,code,length:75,border:"None"},"Inventory"]);
}
function groups(){return ["All","Essentials",...new Set(starters.map(s=>s[2]).filter(Boolean).sort())]}
function openTemplates(group="All"){
  dialog("Templates",templates());
  $("#group").value=group;
  gallery();
}
function typeBar(){
  $("#types").innerHTML='<select aria-label="Browse label type" onchange="openTemplates(this.value);this.selectedIndex=0"><option value="All">Switch label type…</option>'+
    groups().map(g=>'<option>'+g+'</option>').join("")+'</select><button onclick="load({headline:\'LABEL\',detail:\'\',type:\'None\',border:\'None\'})">New label</button>';
}
