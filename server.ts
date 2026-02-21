import express from 'express';
import { createServer as createViteServer } from 'vite';
import db from './server/db';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get('/api/inventory', (req, res) => {
    const items = db.prepare('SELECT * FROM inventory').all();
    res.json(items);
  });

  app.post('/api/inventory', (req, res) => {
    const {
      reorder_check, part_name, part_description, part_color, location, vendor,
      last_purchase_date, quantity_purchased, previous_quantity, total_quantity, minimum_quantity, price
    } = req.body;

    const stmt = db.prepare(`
      INSERT INTO inventory (
        reorder_check, part_name, part_description, part_color, location, vendor,
        last_purchase_date, quantity_purchased, previous_quantity, total_quantity, minimum_quantity, price
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const info = stmt.run(
      reorder_check ? 1 : 0, part_name, part_description, part_color, location, vendor,
      last_purchase_date, quantity_purchased, previous_quantity, total_quantity, minimum_quantity, price
    );

    res.json({ id: info.lastInsertRowid });
  });

  app.put('/api/inventory/:id', (req, res) => {
    const { id } = req.params;
    const {
      reorder_check, part_name, part_description, part_color, location, vendor,
      last_purchase_date, quantity_purchased, previous_quantity, total_quantity, minimum_quantity, price
    } = req.body;

    const stmt = db.prepare(`
      UPDATE inventory SET
        reorder_check = ?, part_name = ?, part_description = ?, part_color = ?, location = ?, vendor = ?,
        last_purchase_date = ?, quantity_purchased = ?, previous_quantity = ?, total_quantity = ?, minimum_quantity = ?, price = ?
      WHERE id = ?
    `);

    stmt.run(
      reorder_check ? 1 : 0, part_name, part_description, part_color, location, vendor,
      last_purchase_date, quantity_purchased, previous_quantity, total_quantity, minimum_quantity, price, id
    );

    res.json({ success: true });
  });

  app.delete('/api/inventory/:id', (req, res) => {
    const { id } = req.params;
    db.prepare('DELETE FROM inventory WHERE id = ?').run(id);
    res.json({ success: true });
  });

  app.get('/api/reorder', (req, res) => {
    const items = db.prepare('SELECT * FROM inventory WHERE reorder_check = 1 OR total_quantity <= minimum_quantity').all();
    res.json(items);
  });

  app.post('/api/bills', (req, res) => {
    const { 
      customer_name, customer_address, customer_mobile, 
      motor_no, chassis_no, service_date, 
      initial_observation, missing_damaged_parts, technician_name, 
      labour_charges, vehicle_photo, items 
    } = req.body;
    // items is an array of { item_id, quantity, price }

    const parts_total = items.reduce((sum: number, item: any) => sum + (item.quantity * item.price), 0);
    const total_amount = parts_total + (Number(labour_charges) || 0);
    const date = new Date().toISOString();

    const insertBill = db.transaction(() => {
      const billStmt = db.prepare(`
        INSERT INTO bills (
          date, customer_name, customer_address, customer_mobile, 
          motor_no, chassis_no, service_date, 
          initial_observation, missing_damaged_parts, technician_name, 
          labour_charges, vehicle_photo, total_amount
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const billInfo = billStmt.run(
        date, customer_name, customer_address, customer_mobile,
        motor_no, chassis_no, service_date,
        initial_observation, missing_damaged_parts, technician_name,
        labour_charges || 0, vehicle_photo || '', total_amount
      );
      const billId = billInfo.lastInsertRowid;

      const itemStmt = db.prepare('INSERT INTO bill_items (bill_id, item_id, quantity, price) VALUES (?, ?, ?, ?)');
      const updateInventoryStmt = db.prepare('UPDATE inventory SET total_quantity = total_quantity - ? WHERE id = ?');

      for (const item of items) {
        itemStmt.run(billId, item.item_id, item.quantity, item.price);
        updateInventoryStmt.run(item.quantity, item.item_id);
      }

      return billId;
    });

    try {
      const billId = insertBill();
      res.json({ success: true, billId });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to create bill' });
    }
  });

  app.get('/api/bills', (req, res) => {
    const bills = db.prepare('SELECT * FROM bills ORDER BY date DESC').all();
    res.json(bills);
  });

  app.get('/api/bills/:id', (req, res) => {
    const { id } = req.params;
    const bill = db.prepare('SELECT * FROM bills WHERE id = ?').get(id);
    if (!bill) {
      return res.status(404).json({ error: 'Bill not found' });
    }
    const items = db.prepare(`
      SELECT bi.*, i.part_name 
      FROM bill_items bi 
      JOIN inventory i ON bi.item_id = i.id 
      WHERE bi.bill_id = ?
    `).all(id);
    res.json({ ...bill, items });
  });

  app.delete('/api/bills/:id', (req, res) => {
    const { id } = req.params;
    
    const deleteBill = db.transaction(() => {
      // Get items to restore inventory
      const items = db.prepare('SELECT item_id, quantity FROM bill_items WHERE bill_id = ?').all(id) as any[];
      const updateInventoryStmt = db.prepare('UPDATE inventory SET total_quantity = total_quantity + ? WHERE id = ?');
      
      for (const item of items) {
        updateInventoryStmt.run(item.quantity, item.item_id);
      }
      
      // Delete items and bill
      db.prepare('DELETE FROM bill_items WHERE bill_id = ?').run(id);
      db.prepare('DELETE FROM bills WHERE id = ?').run(id);
    });

    try {
      deleteBill();
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to delete bill' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
