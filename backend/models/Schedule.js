module.exports = (sequelize, DataTypes) => {
    const Schedule = sequelize.define('Schedule', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        departureTime: {
            type: DataTypes.DATE,
            allowNull: false
        },
        arrivalTimeEst: {
            type: DataTypes.DATE,
            allowNull: false
        },
        priceVip: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        priceClassic: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        routeId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'Routes',
                key: 'id'
            }
        },
        busId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'Buses',
                key: 'id'
            }
        },
        agencyId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'Agencies',
                key: 'id'
            }
        }
    }, {
        timestamps: true
    });

    return Schedule;
};
