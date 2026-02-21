import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.resolve(process.cwd(), 'inventory.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reorder_check BOOLEAN,
    part_name TEXT,
    part_description TEXT,
    part_color TEXT,
    location TEXT,
    vendor TEXT,
    last_purchase_date TEXT,
    quantity_purchased INTEGER,
    previous_quantity INTEGER,
    total_quantity INTEGER,
    minimum_quantity INTEGER,
    price REAL DEFAULT 0.0
  );

  CREATE TABLE IF NOT EXISTS bills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT,
    customer_name TEXT,
    customer_address TEXT,
    customer_mobile TEXT,
    motor_no TEXT,
    chassis_no TEXT,
    service_date TEXT,
    initial_observation TEXT,
    missing_damaged_parts TEXT,
    technician_name TEXT,
    labour_charges REAL DEFAULT 0.0,
    vehicle_photo TEXT,
    total_amount REAL
  );

  CREATE TABLE IF NOT EXISTS bill_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    bill_id INTEGER,
    item_id INTEGER,
    quantity INTEGER,
    price REAL,
    FOREIGN KEY(bill_id) REFERENCES bills(id),
    FOREIGN KEY(item_id) REFERENCES inventory(id)
  );
`);

// Check if inventory is empty, if so, seed it
const countStmt = db.prepare('SELECT COUNT(*) as count FROM inventory');
const count = countStmt.get() as { count: number };

if (count.count === 0) {
  const csvData = `Reorder check,PART NAME,Part Description ,Part Color,Location,Vendor,Last purchase date,"Quantity Purchased",Previous Quantity,Total Quantity,Minimum Quantity
FALSE,Pedals plate,Rubie,Black,Shelf 1,Yakuza,,0,6,6,1
TRUE,Tool box rear part,Raavta,Black,Shelf 1,Yakuza,,,1,1,1
FALSE,Goods case,Sparrow ,Black,Shelf 1,Yakuza,,,2,2,1
FALSE,Goods case,Rubie,Black,Shelf 1,Yakuza,,,2,2,1
FALSE,Goods case,Viraj,Black,Shelf 1,Yakuza,,,2,2,1
FALSE,Tool box rear part,Ramie,Black,Shelf 1,Yakuza,,,2,2,1
FALSE,Rear Fender,Rubie,Black,Shelf 1,Yakuza,,,5,5,1
FALSE,Rear Fender,Sparrow ,Black,Shelf 1,Yakuza,,,2,2,1
FALSE,Rear Fender,Ramie,Black,Shelf 1,Yakuza,,,9,9,1
FALSE,Pedals plate,Ramie,Black,Shelf 1,Yakuza,,,3,3,1
FALSE,Tachometer cover,Rubie,Black,Shelf 1,Yakuza,,,4,4,1
TRUE,Tachometer cover,Ramie,Black,Shelf 1,Yakuza,,,1,1,1
TRUE,Tachometer cover,Raavta,Black,Shelf 1,Yakuza,,,1,1,1
FALSE,Head light cover decoration,Rubie old,Black,Shelf 1,Yakuza,,,8,8,1
FALSE,Head light cover decoration,Rubie new,Black,Shelf 1,Yakuza,,,3,3,1
FALSE,Head cover decoration,Rubie ,Black,Shelf 1,Yakuza,,,8,8,1
FALSE,Panel plastic decoration ,Rubie,Black,Shelf 1,Yakuza,,,10,10,1
FALSE,Tool box plate fender,Rubie,Black,Shelf 1,Yakuza,,,3,3,1
FALSE,Tool case cover,Rubie,Black,Shelf 1,Yakuza,,,5,5,1
FALSE,Tool case cover,Raavta,Black,Shelf 1,Yakuza,,,2,2,1
FALSE,Rear inside fender flate,All models,Black,Shelf 1,Yakuza,,,16,16,1
FALSE,Goods case inside cover,Sparrow ,Black,Shelf 1,Yakuza,,,3,3,1
FALSE,Rear inside fender bend,Rubie,Black,Shelf 1,Yakuza,,,8,8,1
FALSE,Pedals plate cover,Rubie,Black,Shelf 1,Yakuza,,,2,2,1
TRUE,Goods case inside cover,Sparrow plus,Black,Shelf 1,Yakuza,,,1,1,1
FALSE,Rear fork protect left,Rubie,Black,Shelf 1,Yakuza,,,12,12,1
FALSE,Rear fork protect right,Rubie,Black,Shelf 1,Yakuza,,,12,12,1
FALSE,Battery wire ,Small,Red,Shelf 1,After-Market,,,250,250,1
FALSE,Battery wire ,Large,Red,Shelf 1,After-Market,,,200,200,1
TRUE,Rear fork protect left,Raavta,Black,Shelf 1,Yakuza,,,1,1,1
TRUE,Rear fork protect left,Sparrow plus,Black,Shelf 1,Yakuza,,,1,1,1
TRUE,Rear fork protect left,Sparrow ,Black,Shelf 1,Yakuza,,,1,1,1
TRUE,Rear fork protect right,Raavta,Black,Shelf 1,Yakuza,,,1,1,1
TRUE,Rear fork protect right,Sparrow plus,Black,Shelf 1,Yakuza,,,1,1,1
TRUE,Rear fork protect right,Sparrow ,Black,Shelf 1,Yakuza,,,1,1,1
FALSE,Side stand,Small,Black,Shelf 1,Yakuza,,,11,11,1
FALSE,Side stand,Medium ,Black,Shelf 1,Yakuza,,,2,2,1
FALSE,Side stand,Large,Black,Shelf 1,Yakuza,,,2,2,1
TRUE,Side footrest patti,Sparrow,Black,Shelf 1,Yakuza,,,1,1,1
FALSE,Throttle,Single socket 3 pin no button,Black,Shelf 1,After-Market,,,13,13,1
FALSE,Throttle,2 socket 3-3 pin single button,Black,Shelf 1,After-Market,,,20,20,1
FALSE,Throttle,3 socket 3-3-2 pin double button,Black,Shelf 1,After-Market,,,45,45,1
FALSE,Throttle muthiya,Extra,Black,Shelf 1,After-Market,,,38,38,1
FALSE,Throttle,Single socket 8 pin double button,Black,Shelf 1,After-Market,,,198,198,1
FALSE,Front Shockup set 27",All models disk,Black,Shelf 1,After-Market,,,9,9,1
FALSE,Front Shockup set 30",All models disk,Black,Shelf 1,After-Market,,,14,14,1
FALSE,Front Shockup set 27",All models without disk,Black,Shelf 1,After-Market,,,5,5,1
FALSE,Front Shockup set 30",All models without disk,Black,Shelf 1,After-Market,,,4,4,1
FALSE,Front Shockup Single,All models extras,Black,Shelf 1,After-Market,,,5,5,1
FALSE,Front Shockup set 27",Viraj,Black,Shelf 1,After-Market,,,2,2,1
FALSE,Rear shockup set,All models,Black,Shelf 1,After-Market,,,11,11,1
FALSE,Rear shockup single,Extra,Black,Shelf 1,After-Market,,,4,4,1
FALSE,Seat,Rubie,Black,Shelf 1,After-Market,,,2,2,1
TRUE,Back carrier,Rubie,Black,Shelf 1,Yakuza,,,1,1,1
FALSE,Back carrier,Raavta,Black,Shelf 1,Yakuza,,,2,2,1
TRUE,Pedal plate,Delta,Black,Shelf 1,Yakuza,,,1,1,1
TRUE,Pedal plate cover,Delta,Black,Shelf 1,Yakuza,,,1,1,1
TRUE,Tool box rear part diggy cover,Viraj,Black,Shelf 1,Yakuza,,,1,1,1
FALSE,Battery box protecting plate decoration set,Rubie,Black,Shelf 1,Yakuza,,,8,8,1
FALSE,Front disk pipe,All models,Black,Shelf 1,After-Market,,,27,27,1
FALSE,Rear disk pipe,All models,Black,Shelf 1,After-Market,,,18,18,1
FALSE,Back carrier support,All models,Black,Shelf 1,After-Market,,,8,8,1
FALSE,Rear fork,All models,Black,Shelf 1,yakuza,,,11,11,1
FALSE,Front brake wire,All models,Black,Shelf 1,yakuza,,,27,27,1
FALSE,Front disk pipe,All models,Black,Shelf 1,yakuza,,,15,15,1
TRUE,Rear disk pipe,All models,Black,Shelf 1,yakuza,,,1,1,1
FALSE,Back carrier,Viraj,Black,Shelf 1,yakuza,,,3,3,1
FALSE,Rear brake wire,All models,Black,Shelf 1,yakuza,,,171,171,1
TRUE,Handle,All model,Black,Shelf 1,yakuza,,,1,1,1
FALSE,Back carrier,Rubie iron old assesories part,Black,Shelf 1,yakuza,,,2,2,1
FALSE,Main stand,All model,Black,Shelf 1,yakuza,,,3,3,1
TRUE,Goods case,Sparrow pro,Black,Shelf 1,Yakuza,,,1,1,1`;

  const rows = csvData.split('\n').slice(1); // Skip header
  const insertStmt = db.prepare(`
    INSERT INTO inventory (
      reorder_check, part_name, part_description, part_color, location, vendor, 
      last_purchase_date, quantity_purchased, previous_quantity, total_quantity, minimum_quantity, price
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertMany = db.transaction((items) => {
    for (const item of items) {
      const cols = item.split(',');
      if (cols.length >= 11 && cols[1].trim() !== '') {
        const reorder_check = cols[0] === 'TRUE' ? 1 : 0;
        const part_name = cols[1];
        const part_description = cols[2];
        const part_color = cols[3];
        const location = cols[4];
        const vendor = cols[5];
        const last_purchase_date = cols[6];
        const quantity_purchased = parseInt(cols[7]) || 0;
        const previous_quantity = parseInt(cols[8]) || 0;
        const total_quantity = parseInt(cols[9]) || 0;
        const minimum_quantity = parseInt(cols[10]) || 0;
        // Generate a random price between 10 and 500 for testing billing
        const price = Math.floor(Math.random() * 490) + 10;
        
        insertStmt.run(
          reorder_check, part_name, part_description, part_color, location, vendor,
          last_purchase_date, quantity_purchased, previous_quantity, total_quantity, minimum_quantity, price
        );
      }
    }
  });

  insertMany(rows);
  console.log('Database seeded successfully.');
}

export default db;
