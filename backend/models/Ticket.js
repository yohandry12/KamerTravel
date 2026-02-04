module.exports = (sequelize, DataTypes) => {
    const Ticket = sequelize.define('Ticket', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        passengerName: {
            type: DataTypes.STRING,
            allowNull: false
        },
        seatNumber: {
            type: DataTypes.STRING,
            allowNull: true // Null if free seating
        },
        status: {
            type: DataTypes.ENUM('valid', 'used', 'cancelled'),
            defaultValue: 'valid'
        },
        bookingId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'Bookings',
                key: 'id'
            }
        }
    }, {
        timestamps: true
    });

    return Ticket;
};
