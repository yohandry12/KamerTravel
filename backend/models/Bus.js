module.exports = (sequelize, DataTypes) => {
    const Bus = sequelize.define('Bus', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        plateNumber: {
            type: DataTypes.STRING,
            allowNull: false
        },
        capacity: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        type: {
            type: DataTypes.ENUM('vip', 'classic'),
            defaultValue: 'classic'
        },
        features: {
            type: DataTypes.JSON, // e.g. ["AC", "Wifi", "TV"]
            allowNull: true
        },
        agencyId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'Agencies',
                key: 'id'
            }
        }
    }, {
        timestamps: true
    });

    return Bus;
};
