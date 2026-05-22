const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_FILE = path.join(__dirname, '../data/database.json');

// Ensure database directory and file exist
function initializeDB() {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  let shouldInitialize = false;
  if (!fs.existsSync(DB_FILE)) {
    shouldInitialize = true;
  } else {
    try {
      const stats = fs.statSync(DB_FILE);
      if (stats.size === 0) {
        shouldInitialize = true;
      } else {
        const raw = fs.readFileSync(DB_FILE, 'utf8');
        JSON.parse(raw);
      }
    } catch (e) {
      shouldInitialize = true;
    }
  }

  if (shouldInitialize) {
    const salt = bcrypt.genSaltSync(10);
    
    // Default hashed passwords
    const studentHash = bcrypt.hashSync('student123', salt);
    const facultyHash = bcrypt.hashSync('faculty123', salt);
    const adminHash = bcrypt.hashSync('admin123', salt);
    const securityHash = bcrypt.hashSync('security123', salt);

    const defaultData = {
      users: [
        {
          id: "U1",
          email: "student@university.edu",
          password: studentHash,
          name: "Alex Mercer",
          role: "student",
          department: "Computer Science",
          studentId: "CS-2024-8976",
          avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=Alex",
          vehicle: {
            plate: "XYZ-9876",
            model: "Tesla Model 3",
            type: "car",
            isEv: true
          }
        },
        {
          id: "U2",
          email: "faculty@university.edu",
          password: facultyHash,
          name: "Dr. Sarah Jenkins",
          role: "faculty",
          department: "Electrical Engineering",
          studentId: "EE-FAC-4421",
          avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=Sarah",
          vehicle: {
            plate: "EV-7890",
            model: "Nissan Leaf",
            type: "car",
            isEv: true
          }
        },
        {
          id: "U3",
          email: "admin@university.edu",
          password: adminHash,
          name: "Chief Admin Officer",
          role: "admin",
          department: "Campus Operations",
          studentId: "ADM-0001",
          avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=Admin",
          vehicle: {
            plate: "ADM-CAR1",
            model: "Ford Explorer",
            type: "car",
            isEv: false
          }
        },
        {
          id: "U4",
          email: "security@university.edu",
          password: securityHash,
          name: "Officer Martinez",
          role: "security",
          department: "Campus Security",
          studentId: "SEC-9902",
          avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=Security",
          vehicle: {
            plate: "SEC-PAT1",
            model: "Ford Interceptor",
            type: "car",
            isEv: false
          }
        }
      ],
      slots: [],
      reservations: [],
      logs: []
    };

    // Initialize 40 slots
    // Sector A (A1 to A20): Cars (A1-A15 available, A16-A17 reserved, A18-A20 occupied)
    for (let i = 1; i <= 20; i++) {
      let status = "Available";
      let reservedBy = null;
      let occupiedBy = null;

      if (i === 18) {
        status = "Reserved";
        reservedBy = "U1"; // Pre-reserved by Alex
      } else if (i === 19) {
        status = "Occupied";
        occupiedBy = "EV-7890"; // Pre-occupied by Sarah's car
      } else if (i === 20) {
        status = "Occupied";
        occupiedBy = "SEC-PAT1";
      }

      defaultData.slots.push({
        id: `A${i}`,
        type: "car",
        status: status,
        reservedBy: reservedBy,
        occupiedBy: occupiedBy
      });
    }

    // Sector B (B1 to B20): Hybrid. B1-B10 are bikes, B11-B20 are EV spots.
    for (let i = 1; i <= 20; i++) {
      const isEv = i > 10;
      const type = isEv ? "ev" : "bike";
      let status = "Available";
      let reservedBy = null;
      let occupiedBy = null;

      if (i === 5) {
        status = "Occupied";
        occupiedBy = "BIKE-332";
      } else if (i === 15) {
        status = "Reserved";
        reservedBy = "U2"; // Pre-reserved by Sarah
      }

      defaultData.slots.push({
        id: `B${i}`,
        type: type,
        status: status,
        reservedBy: reservedBy,
        occupiedBy: occupiedBy
      });
    }

    // Pre-seed some reservations
    defaultData.reservations.push(
      {
        id: "R1",
        userId: "U1",
        slotId: "A18",
        vehiclePlate: "XYZ-9876",
        startTime: new Date().toISOString(),
        status: "Active"
      },
      {
        id: "R2",
        userId: "U2",
        slotId: "B15",
        vehiclePlate: "EV-7890",
        startTime: new Date().toISOString(),
        status: "Active"
      }
    );

    // Pre-seed some historical logs for analytics charts
    const now = new Date();
    defaultData.logs.push(
      {
        id: "L1",
        userId: "U1",
        userName: "Alex Mercer",
        vehiclePlate: "XYZ-9876",
        slotId: "A5",
        gate: "Main Entrance",
        action: "Entry",
        timestamp: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString() // 1 day ago
      },
      {
        id: "L2",
        userId: "U1",
        userName: "Alex Mercer",
        vehiclePlate: "XYZ-9876",
        slotId: "A5",
        gate: "North Exit",
        action: "Exit",
        timestamp: new Date(now.getTime() - 20 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "L3",
        userId: "U2",
        userName: "Dr. Sarah Jenkins",
        vehiclePlate: "EV-7890",
        slotId: "B12",
        gate: "East Gate",
        action: "Entry",
        timestamp: new Date(now.getTime() - 8 * 60 * 60 * 1000).toISOString() // 8 hours ago
      },
      {
        id: "L4",
        userId: "U2",
        userName: "Dr. Sarah Jenkins",
        vehiclePlate: "EV-7890",
        slotId: "B12",
        gate: "East Gate",
        action: "Exit",
        timestamp: new Date(now.getTime() - 4 * 60 * 60 * 1000).toISOString()
      }
    );

    fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2), 'utf8');
  }
}

// Low-level read/write operations (synchronous, blocking thread-safe within Node event loop)
function readData() {
  initializeDB();
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    console.error("Error reading database JSON:", e.message);
    return { users: [], slots: [], reservations: [], logs: [] };
  }
}

function writeData(data) {
  initializeDB();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

// User CRUD operations
const usersDB = {
  getAll: () => readData().users,
  getById: (id) => readData().users.find(u => u.id === id),
  getByEmail: (email) => readData().users.find(u => u.email.toLowerCase() === email.toLowerCase()),
  create: (user) => {
    const data = readData();
    const newId = "U" + (data.users.length + 1);
    const salt = bcrypt.genSaltSync(10);
    const hashed = bcrypt.hashSync(user.password || 'password123', salt);
    
    const newUser = {
      id: newId,
      email: user.email,
      password: hashed,
      name: user.name || "New User",
      role: user.role || "student",
      department: user.department || "General",
      studentId: user.studentId || `STU-${Math.floor(1000 + Math.random() * 9000)}`,
      avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(user.name || "New")}`,
      vehicle: user.vehicle || { plate: "N/A", model: "N/A", type: "car", isEv: false }
    };

    data.users.push(newUser);
    writeData(data);
    return newUser;
  },
  update: (id, updates) => {
    const data = readData();
    const idx = data.users.findIndex(u => u.id === id);
    if (idx === -1) return null;

    const user = data.users[idx];
    if (updates.name) user.name = updates.name;
    if (updates.email) user.email = updates.email;
    if (updates.department) user.department = updates.department;
    if (updates.studentId) user.studentId = updates.studentId;
    if (updates.role) user.role = updates.role;
    if (updates.avatar) user.avatar = updates.avatar;
    
    if (updates.password) {
      const salt = bcrypt.genSaltSync(10);
      user.password = bcrypt.hashSync(updates.password, salt);
    }

    if (updates.vehicle) {
      user.vehicle = {
        plate: updates.vehicle.plate || user.vehicle.plate || "N/A",
        model: updates.vehicle.model || user.vehicle.model || "N/A",
        type: updates.vehicle.type || user.vehicle.type || "car",
        isEv: updates.vehicle.isEv !== undefined ? updates.vehicle.isEv : user.vehicle.isEv
      };
    }

    data.users[idx] = user;
    writeData(data);
    return user;
  },
  delete: (id) => {
    const data = readData();
    const filtered = data.users.filter(u => u.id !== id);
    if (filtered.length === data.users.length) return false;
    data.users = filtered;
    writeData(data);
    return true;
  },
  verifyPassword: (inputPassword, hashedPassword) => {
    return bcrypt.compareSync(inputPassword, hashedPassword);
  }
};

// Slot operations
const slotsDB = {
  getAll: () => readData().slots,
  getById: (id) => readData().slots.find(s => s.id === id),
  update: (id, updates) => {
    const data = readData();
    const idx = data.slots.findIndex(s => s.id === id);
    if (idx === -1) return null;

    const slot = data.slots[idx];
    if (updates.status) slot.status = updates.status;
    if (updates.reservedBy !== undefined) slot.reservedBy = updates.reservedBy;
    if (updates.occupiedBy !== undefined) slot.occupiedBy = updates.occupiedBy;

    data.slots[idx] = slot;
    writeData(data);
    return slot;
  }
};

// Reservation operations
const reservationsDB = {
  getAll: () => readData().reservations,
  getById: (id) => readData().reservations.find(r => r.id === id),
  getActiveByUserId: (userId) => readData().reservations.find(r => r.userId === userId && r.status === "Active"),
  create: (userId, slotId, vehiclePlate) => {
    const data = readData();
    
    // Check if slot is already reserved or occupied
    const slot = data.slots.find(s => s.id === slotId);
    if (!slot || slot.status !== "Available") {
      throw new Error(`Slot ${slotId} is not available.`);
    }

    // Check if user already has an active reservation
    const hasActive = data.reservations.some(r => r.userId === userId && r.status === "Active");
    if (hasActive) {
      throw new Error("You already have an active reservation.");
    }

    const newId = "R" + (data.reservations.length + 1);
    const newReservation = {
      id: newId,
      userId,
      slotId,
      vehiclePlate,
      startTime: new Date().toISOString(),
      status: "Active"
    };

    // Update the slot state
    const slotIdx = data.slots.findIndex(s => s.id === slotId);
    data.slots[slotIdx].status = "Reserved";
    data.slots[slotIdx].reservedBy = userId;

    data.reservations.push(newReservation);
    writeData(data);
    return newReservation;
  },
  cancel: (reservationId) => {
    const data = readData();
    const idx = data.reservations.findIndex(r => r.id === reservationId);
    if (idx === -1) return false;

    const reservation = data.reservations[idx];
    if (reservation.status !== "Active") return false;

    reservation.status = "Cancelled";
    
    // Free the slot
    const slotIdx = data.slots.findIndex(s => s.id === reservation.slotId);
    if (slotIdx !== -1) {
      data.slots[slotIdx].status = "Available";
      data.slots[slotIdx].reservedBy = null;
      data.slots[slotIdx].occupiedBy = null;
    }

    data.reservations[idx] = reservation;
    writeData(data);
    return true;
  },
  complete: (reservationId) => {
    const data = readData();
    const idx = data.reservations.findIndex(r => r.id === reservationId);
    if (idx === -1) return false;

    const reservation = data.reservations[idx];
    if (reservation.status !== "Active") return false;

    reservation.status = "Completed";
    data.reservations[idx] = reservation;
    writeData(data);
    return true;
  }
};

// Log operations
const logsDB = {
  getAll: () => readData().logs,
  create: (userId, userName, vehiclePlate, slotId, gate, action) => {
    const data = readData();
    const newId = "L" + (data.logs.length + 1);
    const newLog = {
      id: newId,
      userId: userId || "GUEST",
      userName: userName || "Visitor",
      vehiclePlate: vehiclePlate || "N/A",
      slotId: slotId || "N/A",
      gate: gate || "Main Entrance",
      action: action, // "Entry" or "Exit"
      timestamp: new Date().toISOString()
    };

    data.logs.push(newLog);
    writeData(data);
    return newLog;
  }
};

module.exports = {
  users: usersDB,
  slots: slotsDB,
  reservations: reservationsDB,
  logs: logsDB,
  initializeDB
};
