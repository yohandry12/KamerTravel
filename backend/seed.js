const db = require('./models');
const bcrypt = require('bcryptjs');

const seed = async () => {
    try {
        await db.sequelize.sync({ force: true });
        console.log('Database synced (force: true).');

        // 1. Create Admin & Agency Admins
        const hashedPwd = await bcrypt.hash('password123', 10);

        const travelers = await db.User.bulkCreate([
            { email: 'moussa@example.com', password_hash: hashedPwd, role: 'traveler', firstName: 'Moussa', lastName: 'Diop', phone: '677000000' },
            { email: 'claire@example.com', password_hash: hashedPwd, role: 'traveler', firstName: 'Claire', lastName: 'Ewane', phone: '699000000' }
        ]);

        const agencyAdmin = await db.User.create({
            email: 'admin@finexs.com',
            password_hash: hashedPwd,
            role: 'agency_admin',
            firstName: 'Clarisse',
            lastName: 'Agent',
            phone: '655111222'
        });

        // 2. Create Agency
        const agency = await db.Agency.create({
            name: 'Finexs Voyages',
            logoUrl: 'https://via.placeholder.com/150',
            contactInfo: 'Douala, Akwa. Tel: 6XXXXXXXX',
            adminId: agencyAdmin.id
        });

        // 3. Create Buses
        const buses = await db.Bus.bulkCreate([
            { plateNumber: 'LT-123-AA', capacity: 70, type: 'classic', features: ['TV'], agencyId: agency.id },
            { plateNumber: 'LT-456-BB', capacity: 50, type: 'vip', features: ['AC', 'Wifi', 'TV', 'USB'], agencyId: agency.id }
        ]);

        // 4. Create Routes
        const routes = await db.Route.bulkCreate([
            { origin: 'Douala', destination: 'Yaoundé', estimatedDuration: 240, agencyId: agency.id },
            { origin: 'Yaoundé', destination: 'Douala', estimatedDuration: 240, agencyId: agency.id }
        ]);

        // 5. Create Schedules for tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(7, 0, 0, 0);

        const schedules = await db.Schedule.bulkCreate([
            {
                departureTime: tomorrow,
                arrivalTimeEst: new Date(tomorrow.getTime() + 4 * 60 * 60 * 1000),
                priceClassic: 5000,
                priceVip: 10000,
                routeId: routes[0].id,
                busId: buses[0].id,
                agencyId: agency.id
            },
            {
                departureTime: new Date(tomorrow.getTime() + 7 * 60 * 60 * 1000), // 14:00
                arrivalTimeEst: new Date(tomorrow.getTime() + 11 * 60 * 60 * 1000),
                priceClassic: 5000,
                priceVip: 10000,
                routeId: routes[0].id,
                busId: buses[1].id,
                agencyId: agency.id
            }
        ]);

        console.log('Seeding completed successfully!');
        process.exit();
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seed();
