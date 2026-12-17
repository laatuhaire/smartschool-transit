'use strict';

const roles = [
    {
        name: 'System Administrator',
        description: 'Manages system accounts, roles and configuration.'
    },
    {
        name: 'Transport Administrator',
        description: 'Plans daily transport and manages students, pickup points, vehicles, drivers, routes and trips.'
    },
    {
        name: 'Driver',
        description: 'Views assigned trips and records pickup and drop-off progress.'
    },
    {
        name: 'Parent/Guardian',
        description: 'Views transport information and status updates for their own child where this feature is enabled.'
    }
];

/** @type {import('sequelize-cli').Seeder} */
module.exports = {
    async up(queryInterface) {
        const now = new Date();

        await queryInterface.bulkInsert(
            'roles',
            roles.map(role => ({
                ...role,
                created_at: now,
                updated_at: now
            }))
        );
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('roles', {
            name: {
                [Sequelize.Op.in]: roles.map(role => role.name)
            }
        });
    }
};
