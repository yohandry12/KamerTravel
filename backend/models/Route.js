module.exports = (sequelize, DataTypes) => {
    const Route = sequelize.define('Route', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        origin: {
            type: DataTypes.STRING,
            allowNull: false
        },
        destination: {
            type: DataTypes.STRING,
            allowNull: false
        },
        estimatedDuration: {
            type: DataTypes.STRING,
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

    return Route;
};
