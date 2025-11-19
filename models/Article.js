const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/db'); // ✅ destructure sequelize here

class Article extends Model {}

Article.init(
    {
        id: {
            type: DataTypes.INTEGER.UNSIGNED,
            autoIncrement: true,
            primaryKey: true,
        },
        title: { type: DataTypes.STRING(500), allowNull: false },
        slug: { type: DataTypes.STRING(500), allowNull: false, unique: true },
        summary: { type: DataTypes.TEXT, allowNull: true },
        content: { type: DataTypes.TEXT, allowNull: false },
        author: { type: DataTypes.STRING(255), allowNull: false, defaultValue: 'Sentinova Staff' },
        category: { type: DataTypes.STRING(150), allowNull: true, defaultValue: 'General' },
        image: { type: DataTypes.STRING(500), allowNull: true },
        publishedAt: { type: DataTypes.DATE, allowNull: true },
        isPublished: { type: DataTypes.BOOLEAN, defaultValue: true },
        source_url: { type: DataTypes.STRING(500), allowNull: true },
        createdAt: { type: DataTypes.DATE, field: 'created_at', defaultValue: DataTypes.NOW },
        updatedAt: { type: DataTypes.DATE, field: 'updated_at', defaultValue: DataTypes.NOW },
    },
    {
        sequelize, // ✅ this now points to the live instance
        modelName: 'Article',
        tableName: 'articles',
        timestamps: true,
    }
);

module.exports = Article;
