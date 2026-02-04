module.exports = (sequelize, DataTypes) => {
    const Booking = sequelize.define('Booking', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        status: {
            type: DataTypes.ENUM('pending', 'confirmed', 'paid', 'cancelled', 'completed'),
            defaultValue: 'pending'
        },
        paymentMethod: {
            type: DataTypes.ENUM('agency', 'mobile_money'),
            defaultValue: 'agency'
        },
        paymentStatus: {
            type: DataTypes.ENUM('pending', 'paid'),
            defaultValue: 'pending'
        },
        qrCodeToken: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        totalPrice: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        passengerCount: {
            type: DataTypes.INTEGER,
            defaultValue: 1
        },
        travelClass: {
            type: DataTypes.ENUM('classic', 'vip'),
            defaultValue: 'classic'
        },
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'Users',
                key: 'id'
            }
        },
        scheduleId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'Schedules',
                key: 'id'
            }
        }
    }, {
        timestamps: true
    });

    return Booking;
};
