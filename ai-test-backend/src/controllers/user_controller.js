import { User } from '../models/user_model.js';

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}); // puedes filtrar por rol si usas 'estudiante'
    res.json({ success: true, users });
  } catch (error) {
    console.error('Error al obtener usuarios:', error.message);
    res.status(500).json({ success: false, message: 'Error al obtener usuarios' });
  }
};
