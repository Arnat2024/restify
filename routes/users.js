import mongoose from 'mongoose';
import User from '../models/User.js';

export default function (server) {
    // 📌 Отримання всіх користувачів
    // Видаляємо 'next', залишаємо тільки (req, res)
    server.get('/users', async (req, res) => {
        try {
            const users = await User.find();
            res.send(users);
        } catch (err) {
            res.send(500, { error: err.message });
        }
    });

    // 📌 Створення користувача
    server.post('/users', async (req, res) => {
        try {
            const newUser = new User(req.body);
            await newUser.save();
            res.send(201, newUser);
        } catch (err) {
            res.send(500, { error: err.message });
        }
    });

    // 📌 Оновлення
    server.put('/users/:id', async (req, res) => {
        const { id } = req.params;
        try {
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.send(400, { error: 'Invalid ID format' });
            }
            const updatedUser = await User.findByIdAndUpdate(id, req.body, { new: true });
            if (!updatedUser) {
                return res.send(404, { error: 'User not found' });
            }
            res.send({ message: 'User updated', user: updatedUser });
        } catch (err) {
            res.send(500, { error: 'Internal Error' });
        }
    });

    // 📌 Видалення
    server.del('/users/:id', async (req, res) => {
        const { id } = req.params;
        try {
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.send(400, { error: 'Invalid ID format' });
            }
            const deletedUser = await User.findByIdAndDelete(id);
            if (!deletedUser) {
                return res.send(404, { error: 'User not found' });
            }
            res.send({ message: 'User deleted' });
        } catch (err) {
            res.send(500, { error: 'Internal Error' });
        }
    });
};