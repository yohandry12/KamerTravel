module.exports = (sequelize, DataTypes) => {
    const User = sequelize.define('User', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true
            }
        },
        password_hash: {
            type: DataTypes.STRING,
            allowNull: false
        },
        role: {
            type: DataTypes.ENUM('traveler', 'agency_admin', 'super_admin'),
            defaultValue: 'traveler'
        },
        firstName: {
            type: DataTypes.STRING
        },
        lastName: {
            type: DataTypes.STRING
        },
        phone: {
            type: DataTypes.STRING
        },
        avatarUrl: {
            type: DataTypes.STRING
        }
    }, {
        timestamps: true
    });

    return User;
};
