module.exports = (sequelize, DataTypes) => {
    const Agency = sequelize.define('Agency', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        logoUrl: {
            type: DataTypes.STRING
        },
        contactInfo: {
            type: DataTypes.TEXT
        },
        adminId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'Users',
                key: 'id'
            }
        }
    }, {
        timestamps: true
    });

    return Agency;
};
