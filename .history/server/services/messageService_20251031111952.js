import Message from '../models/Message.js';

class MessageService {
  async saveMessage(roomId, sender, content) {
    try {
      const message = new Message({
        roomId,
        sender,
        content
      });
      await message.save();
      return message;
    } catch (error) {
      console.error('Error saving message:', error);
      throw error;
    }
  }

  async getRoomMessages(roomId, limit = 50) {
    try {
      const messages = await Message.find({ roomId })
        .sort({ timestamp: -1 })
        .limit(limit)
        .lean();
      return messages.reverse();
    } catch (error) {
      console.error('Error getting room messages:', error);
      throw error;
    }
  }
}

export default new MessageService();