const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const path = require('path');
const db = require('./utils/db');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize database data
db.initializeDB();

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());

// Express Session configuration
app.use(session({
  secret: 'stitch-campus-parking-secret-key-9982',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Set to true if deploying over HTTPS
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Block direct access to raw .html files in static routes
app.use((req, res, next) => {
  if (req.path.toLowerCase().endsWith('.html')) {
    return res.redirect('/login');
  }
  next();
});

// Serve assets (like screen.png) from the screen subdirectories
const folders = [
  'home_smart_parking_system',
  'login_smart_parking_system',
  'user_dashboard',
  'admin_dashboard',
  'security_console',
  'book_a_slot',
  'slot_availability',
  'entry_exit_logs',
  'my_profile'
];
folders.forEach(folder => {
  app.use(`/${folder}`, express.static(path.join(__dirname, 'views', folder)));
});

// Serve standard public static directory
app.use(express.static("public"));

// Auth Guard Middleware
function requireAuth(roles = []) {
  return (req, res, next) => {
    if (!req.session.user) {
      if (req.xhr || req.headers.accept.indexOf('json') > -1) {
        return res.status(401).json({ error: "Unauthenticated" });
      }
      return res.redirect('/login');
    }

    if (roles.length && !roles.includes(req.session.user.role)) {
      if (req.xhr || req.headers.accept.indexOf('json') > -1) {
        return res.status(403).json({ error: "Forbidden: Insufficient privileges" });
      }
      // Redirect based on role to their correct dashboard
      if (req.session.user.role === 'admin') return res.redirect('/admin');
      if (req.session.user.role === 'security') return res.redirect('/security');
      return res.redirect('/dashboard');
    }

    next();
  };
}

// ==========================================
// FRONTEND ROUTE HANDLERS
// ==========================================

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'home_smart_parking_system/code.html'));
});

app.get('/login', (req, res) => {
  if (req.session.user) {
    if (req.session.user.role === 'admin') return res.redirect('/admin');
    if (req.session.user.role === 'security') return res.redirect('/security');
    return res.redirect('/dashboard');
  }
  res.sendFile(path.join(__dirname, 'views', 'login_smart_parking_system/code.html'));
});

app.get('/dashboard', requireAuth(['student', 'faculty']), (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'user_dashboard/code.html'));
});

app.get('/admin', requireAuth(['admin']), (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'admin_dashboard/code.html'));
});

app.get('/security', requireAuth(['security', 'admin']), (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'security_console/code.html'));
});

app.get('/book', requireAuth(['student', 'faculty', 'admin']), (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'book_a_slot/code.html'));
});

app.get('/slots', requireAuth(['student', 'faculty', 'admin', 'security']), (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'slot_availability/code.html'));
});

app.get('/logs', requireAuth(['student', 'faculty', 'admin', 'security']), (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'entry_exit_logs/code.html'));
});

app.get('/profile', requireAuth(['student', 'faculty', 'admin', 'security']), (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'my_profile/code.html'));
});

// ==========================================
// REST API ENDPOINTS
// ==========================================

// 1. Authenticate & Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  // Look up by email or studentId (both stored in user object)
  const user = db.users.getByEmail(email) || db.users.getAll().find(u => u.studentId && u.studentId.toLowerCase() === email.toLowerCase());
  
  if (!user || !db.users.verifyPassword(password, user.password)) {
    return res.status(401).json({ error: "Invalid credentials. Please verify your ID/Email and password." });
  }

  // Set session (omit password)
  const sessionUser = { ...user };
  delete sessionUser.password;
  req.session.user = sessionUser;

  res.json({ message: "Login successful", user: sessionUser });
});

// 2. Logout Session
app.post('/api/auth/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      return res.status(500).json({ error: "Could not log out" });
    }
    res.clearCookie('connect.sid');
    res.json({ message: "Logged out successfully" });
  });
});

// 3. Get Active User Details
app.get('/api/auth/me', (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: "Unauthenticated" });
  }
  // Fetch fresh data from DB to reflect profile edits
  const freshUser = db.users.getById(req.session.user.id);
  if (!freshUser) {
    return res.status(401).json({ error: "User not found" });
  }
  const sessionUser = { ...freshUser };
  delete sessionUser.password;
  res.json(sessionUser);
});

// 4. Get All Slots
app.get('/api/slots', (req, res) => {
  res.json(db.slots.getAll());
});

// 5. Book a Slot
app.post('/api/slots/book', requireAuth(['student', 'faculty', 'admin']), (req, res) => {
  const { slotId, vehiclePlate } = req.body;
  const userId = req.session.user.id;

  if (!slotId || !vehiclePlate) {
    return res.status(400).json({ error: "Slot ID and Vehicle Plate are required" });
  }

  try {
    const reservation = db.reservations.create(userId, slotId, vehiclePlate);
    
    // Log reservation action
    const freshUser = db.users.getById(userId);
    db.logs.create(userId, freshUser.name, vehiclePlate, slotId, "Web Portal", `Reservation Created for Slot ${slotId}`);

    res.json({ message: `Slot ${slotId} reserved successfully`, reservation });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 6. Cancel Active Reservation
app.post('/api/slots/cancel', requireAuth(['student', 'faculty', 'admin']), (req, res) => {
  const { reservationId } = req.body;

  if (!reservationId) {
    return res.status(400).json({ error: "Reservation ID is required" });
  }

  const reservation = db.reservations.getById(reservationId);
  if (!reservation) {
    return res.status(404).json({ error: "Reservation not found" });
  }

  // Ensure they are the owner of the reservation (or admin)
  if (reservation.userId !== req.session.user.id && req.session.user.role !== 'admin') {
    return res.status(403).json({ error: "Access denied" });
  }

  const success = db.reservations.cancel(reservationId);
  if (success) {
    const freshUser = db.users.getById(reservation.userId);
    db.logs.create(reservation.userId, freshUser.name, reservation.vehiclePlate, reservation.slotId, "Web Portal", `Reservation Cancelled for Slot ${reservation.slotId}`);
    res.json({ message: "Reservation cancelled successfully" });
  } else {
    res.status(400).json({ error: "Could not cancel reservation (it may have expired or already completed)" });
  }
});

// 6b. Cancel Active Reservation (Auto-detect from session)
app.post('/api/slots/cancel-active', requireAuth(['student', 'faculty', 'admin']), (req, res) => {
  const userId = req.session.user.id;
  const activeRes = db.reservations.getActiveByUserId(userId);
  
  if (!activeRes) {
    return res.status(404).json({ error: "No active reservation found to cancel." });
  }

  const success = db.reservations.cancel(activeRes.id);
  if (success) {
    const freshUser = db.users.getById(userId);
    db.logs.create(userId, freshUser.name, activeRes.vehiclePlate, activeRes.slotId, "Web Portal", `Reservation Cancelled for Slot ${activeRes.slotId}`);
    res.json({ message: "Reservation cancelled successfully" });
  } else {
    res.status(400).json({ error: "Could not cancel active reservation." });
  }
});

// 7. RFID Entrance / Exit Simulation Scanner
app.post('/api/rfid/simulate', requireAuth(['security', 'admin']), (req, res) => {
  const { vehiclePlate, gate, action } = req.body;

  if (!vehiclePlate || !gate || !action) {
    return res.status(400).json({ error: "Vehicle plate, gate, and action (Entry/Exit) are required" });
  }

  const normalizedPlate = vehiclePlate.trim().toUpperCase();

  if (action === 'Entry') {
    // 1. Look for an active reservation matching this vehicle plate
    const reservations = db.reservations.getAll();
    const activeRes = reservations.find(r => r.vehiclePlate.toUpperCase() === normalizedPlate && r.status === "Active");

    if (activeRes) {
      // Access Granted via reservation
      const slot = db.slots.getById(activeRes.slotId);
      
      // Update slot state to Occupied
      db.slots.update(activeRes.slotId, {
        status: "Occupied",
        occupiedBy: normalizedPlate
      });

      // Log movement
      const freshUser = db.users.getById(activeRes.userId);
      const log = db.logs.create(activeRes.userId, freshUser.name, normalizedPlate, activeRes.slotId, gate, "Entry");

      return res.json({
        access: "Granted",
        message: `Welcome ${freshUser.name}! Gate opened. Slot ${activeRes.slotId} is occupied.`,
        slotId: activeRes.slotId,
        driver: freshUser.name,
        log
      });
    }

    // 2. If no active reservation, check if the plate belongs to a registered user
    const users = db.users.getAll();
    const registeredUser = users.find(u => u.vehicle && u.vehicle.plate.toUpperCase() === normalizedPlate);

    if (registeredUser) {
      // Find an available slot of their vehicle type (or EV if EV permit enabled)
      const isEv = registeredUser.vehicle.isEv;
      const type = registeredUser.vehicle.type; // "car" or "bike"

      const slots = db.slots.getAll();
      let availableSlot = null;

      if (isEv) {
        // Try EV slots first
        availableSlot = slots.find(s => s.status === "Available" && s.type === "ev");
      }
      
      if (!availableSlot) {
        // Try regular slots matching their vehicle type
        availableSlot = slots.find(s => s.status === "Available" && s.type === type);
      }

      if (availableSlot) {
        // Create an ad-hoc reservation/occupancy
        db.slots.update(availableSlot.id, {
          status: "Occupied",
          occupiedBy: normalizedPlate
        });

        // Log movement
        const log = db.logs.create(registeredUser.id, registeredUser.name, normalizedPlate, availableSlot.id, gate, "Entry");

        return res.json({
          access: "Granted",
          message: `Ad-hoc Entry. Welcome ${registeredUser.name}! Parking at ${availableSlot.id}.`,
          slotId: availableSlot.id,
          driver: registeredUser.name,
          log
        });
      } else {
        return res.status(400).json({
          access: "Denied",
          message: "Access Denied: No available parking slots matching vehicle specifications."
        });
      }
    }

    // 3. Unregistered vehicle / Guest
    // Look for any free slot
    const slots = db.slots.getAll();
    const availableSlot = slots.find(s => s.status === "Available");
    
    if (availableSlot) {
      // Let guest enter
      db.slots.update(availableSlot.id, {
        status: "Occupied",
        occupiedBy: normalizedPlate
      });

      // Log movement
      const log = db.logs.create("GUEST", "Guest / Visitor", normalizedPlate, availableSlot.id, gate, "Entry");

      return res.json({
        access: "Granted",
        message: `Guest Access. Slot ${availableSlot.id} assigned.`,
        slotId: availableSlot.id,
        driver: "Guest / Visitor",
        log
      });
    } else {
      return res.status(403).json({
        access: "Denied",
        message: "Access Denied: Campus Parking is Full."
      });
    }

  } else if (action === 'Exit') {
    // Look for where this vehicle is parked
    const slots = db.slots.getAll();
    const occupiedSlot = slots.find(s => s.occupiedBy && s.occupiedBy.toUpperCase() === normalizedPlate);

    if (occupiedSlot) {
      // Find user matching vehicle plate or slot reservedBy
      const users = db.users.getAll();
      const user = users.find(u => u.vehicle && u.vehicle.plate.toUpperCase() === normalizedPlate) || 
                   (occupiedSlot.reservedBy ? db.users.getById(occupiedSlot.reservedBy) : null);

      const userId = user ? user.id : "GUEST";
      const userName = user ? user.name : "Guest / Visitor";

      // Mark the slot as Available
      db.slots.update(occupiedSlot.id, {
        status: "Available",
        reservedBy: null,
        occupiedBy: null
      });

      // Complete active reservation if one exists
      if (user) {
        const activeRes = db.reservations.getActiveByUserId(user.id);
        if (activeRes && activeRes.slotId === occupiedSlot.id) {
          db.reservations.complete(activeRes.id);
        }
      }

      // Log exit movement
      const log = db.logs.create(userId, userName, normalizedPlate, occupiedSlot.id, gate, "Exit");

      return res.json({
        access: "Granted",
        message: `Goodbye! Gate opened. Slot ${occupiedSlot.id} is now available.`,
        slotId: occupiedSlot.id,
        driver: userName,
        log
      });
    }

    return res.status(404).json({
      access: "Denied",
      message: `Error: Vehicle ${vehiclePlate} is not registered as currently parked in any slot.`
    });
  }

  res.status(400).json({ error: "Invalid action" });
});

// 8. Get Entry/Exit Logs (Filterable)
app.get('/api/logs/entry-exit', (req, res) => {
  const { search, action, timeRange } = req.query;
  let logs = db.logs.getAll();

  // Filter logs by user role.
  // Students and faculty can only view their own logs. Admin and Security can view all.
  if (req.session.user && (req.session.user.role === 'student' || req.session.user.role === 'faculty')) {
    logs = logs.filter(l => l.userId === req.session.user.id);
  }

  // Filter by action (Entry or Exit)
  if (action && action !== 'All') {
    logs = logs.filter(l => l.action.toLowerCase() === action.toLowerCase());
  }

  // Filter by text search (Driver Name, License Plate, Slot ID)
  if (search) {
    const s = search.toLowerCase();
    logs = logs.filter(l => 
      (l.userName && l.userName.toLowerCase().includes(s)) ||
      (l.vehiclePlate && l.vehiclePlate.toLowerCase().includes(s)) ||
      (l.slotId && l.slotId.toLowerCase().includes(s)) ||
      (l.gate && l.gate.toLowerCase().includes(s))
    );
  }

  // Filter by duration select
  if (timeRange && timeRange !== 'All') {
    const now = new Date();
    let cutoff = new Date(0); // Epoch start

    if (timeRange === 'Today') {
      cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (timeRange === '7days') {
      cutoff = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (timeRange === '30days') {
      cutoff = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    logs = logs.filter(l => new Date(l.timestamp) >= cutoff);
  }

  // Sort logs by newest first
  logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  res.json(logs);
});

// 9. Get Live Analytics (Admin Panel)
app.get('/api/admin/analytics', requireAuth(['admin']), (req, res) => {
  const slots = db.slots.getAll();
  const users = db.users.getAll();
  const reservations = db.reservations.getAll();
  const logs = db.logs.getAll();

  const totalSlots = slots.length;
  const availableSlots = slots.filter(s => s.status === 'Available').length;
  const reservedSlots = slots.filter(s => s.status === 'Reserved').length;
  const occupiedSlots = slots.filter(s => s.status === 'Occupied').length;

  const activeBookings = reservations.filter(r => r.status === 'Active').length;
  const totalUsers = users.length;

  // Let's group logs by day for the occupancy trend (last 7 days)
  const now = new Date();
  const dailyStats = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const dayStr = day.toLocaleDateString('en-US', { weekday: 'short' });
    
    // Simple mock historical occupancies for chart aesthetics
    const mockOcc = 15 + Math.floor(Math.sin(i) * 5) + (i % 2 === 0 ? 3 : -2);
    dailyStats.push({ day: dayStr, value: Math.min(38, Math.max(8, mockOcc)) });
  }

  res.json({
    totalSlots,
    availableSlots,
    reservedSlots,
    occupiedSlots,
    activeBookings,
    totalUsers,
    dailyStats,
    occupancyRate: Math.round(((occupiedSlots + reservedSlots) / totalSlots) * 100)
  });
});

// 10. CRUD Admin User endpoints
app.get('/api/admin/users', requireAuth(['admin']), (req, res) => {
  const users = db.users.getAll().map(u => {
    const userCopy = { ...u };
    delete userCopy.password;
    return userCopy;
  });
  res.json(users);
});

app.post('/api/admin/users', requireAuth(['admin']), (req, res) => {
  try {
    const newUser = db.users.create(req.body);
    const userCopy = { ...newUser };
    delete userCopy.password;
    res.json(userCopy);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.put('/api/admin/users/:id', requireAuth(['admin']), (req, res) => {
  const updatedUser = db.users.update(req.params.id, req.body);
  if (!updatedUser) {
    return res.status(404).json({ error: "User not found" });
  }
  const userCopy = { ...updatedUser };
  delete userCopy.password;
  res.json(userCopy);
});

app.delete('/api/admin/users/:id', requireAuth(['admin']), (req, res) => {
  const success = db.users.delete(req.params.id);
  if (!success) {
    return res.status(404).json({ error: "User not found" });
  }
  res.json({ message: "User deleted successfully" });
});

// 11. Override Slot status (Admin Panel)
app.put('/api/admin/slots/:id', requireAuth(['admin']), (req, res) => {
  const { status, reservedBy, occupiedBy } = req.body;
  const slotId = req.params.id;

  const slot = db.slots.getById(slotId);
  if (!slot) {
    return res.status(404).json({ error: "Slot not found" });
  }

  const updatedSlot = db.slots.update(slotId, {
    status,
    reservedBy: reservedBy === "" ? null : reservedBy,
    occupiedBy: occupiedBy === "" ? null : occupiedBy
  });

  // Log manual slot override
  db.logs.create(req.session.user.id, req.session.user.name, occupiedBy || "N/A", slotId, "Admin Panel", `Manual Override: Set to ${status}`);

  res.json(updatedSlot);
});

// 12. Profile Modification (For Logged in User)
app.put('/api/profile', requireAuth(['student', 'faculty', 'admin', 'security']), (req, res) => {
  const userId = req.session.user.id;
  const { name, email, department, studentId, vehicle, password } = req.body;

  const updates = {};
  if (name) updates.name = name;
  if (email) {
    // Check if email is already taken by someone else
    const existing = db.users.getByEmail(email);
    if (existing && existing.id !== userId) {
      return res.status(400).json({ error: "Email is already in use by another user." });
    }
    updates.email = email;
  }
  if (department) updates.department = department;
  if (studentId) updates.studentId = studentId;
  if (password) updates.password = password;
  if (vehicle) updates.vehicle = vehicle;

  const updatedUser = db.users.update(userId, updates);
  
  // Refresh the session user (omit password)
  const sessionUser = { ...updatedUser };
  delete sessionUser.password;
  req.session.user = sessionUser;

  // Log action
  db.logs.create(userId, updatedUser.name, (vehicle && vehicle.plate) || "N/A", "N/A", "Web Portal", "Updated Profile Details");

  res.json({ message: "Profile updated successfully", user: sessionUser });
});

// ==========================================
// START SERVER
// ==========================================
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
