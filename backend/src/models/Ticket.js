const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const User = require('./User');


const Ticket = sequelize.define('Ticket', {

    id: {

        type: DataTypes.UUID,

        defaultValue: DataTypes.UUIDV4,

        primaryKey: true

    },


    subject: {

        type: DataTypes.STRING,

        allowNull: false

    },


    message: {

        type: DataTypes.TEXT,

        allowNull: false

    },


    priority: {

        type: DataTypes.ENUM(
            'low',
            'medium',
            'high',
            'urgent'
        ),

        defaultValue: 'medium'

    },


    status: {

        type: DataTypes.ENUM(
            'open',
            'in-progress',
            'resolved',
            'closed'
        ),

        defaultValue: 'open'

    },


    userId: {

        type: DataTypes.UUID,

        allowNull: false,

        references: {

            model: User,

            key: 'id'

        }

    },


    /*
    |--------------------------------------------------------------------------
    | پاسخ ادمین
    |--------------------------------------------------------------------------
    |
    | پاسخ آخرین مدیر پشتیبانی
    |
    */

    adminReply: {

        type: DataTypes.TEXT,

        allowNull: true

    },


    /*
    |--------------------------------------------------------------------------
    | زمان پاسخ ادمین
    |--------------------------------------------------------------------------
    |
    | برای نمایش تاریخ پاسخ در پنل کاربر
    |
    */

    adminReplyAt: {

        type: DataTypes.DATE,

        allowNull: true

    }


});



/*
|--------------------------------------------------------------------------
| Relations
|--------------------------------------------------------------------------
*/


Ticket.belongsTo(
    User,
    {
        foreignKey: 'userId'
    }
);



User.hasMany(
    Ticket,
    {
        foreignKey: 'userId'
    }
);



module.exports = Ticket;