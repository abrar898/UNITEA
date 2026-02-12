/**
 * Comment Model
 * 
 * Handles storage and retrieval of rumor comments.
 */

const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const constants = require('../config/constants');

/**
 * Load comments data
 */
function loadComments() {
    const filePath = path.resolve(constants.COMMENTS_FILE);
    try {
        if (fs.existsSync(filePath)) {
            return JSON.parse(fs.readFileSync(filePath, 'utf8'));
        }
    } catch (error) {
        console.error('Error loading comments:', error.message);
    }
    return {};
}

/**
 * Save comments data
 */
function saveComments(comments) {
    const filePath = path.resolve(constants.COMMENTS_FILE);
    const dir = path.dirname(filePath);

    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(filePath, JSON.stringify(comments, null, 2));
}

/**
 * Create a new comment
 */
function createComment(rumorId, authorTokenId, content) {
    const comments = loadComments();

    const newComment = {
        id: uuidv4(),
        rumorId,
        authorTokenId,
        content,
        createdAt: new Date().toISOString()
    };

    if (!comments[rumorId]) {
        comments[rumorId] = [];
    }

    comments[rumorId].push(newComment);
    saveComments(comments);

    return newComment;
}

/**
 * Get comments for a rumor
 */
function getCommentsForRumor(rumorId) {
    const comments = loadComments();
    return comments[rumorId] || [];
}

/**
 * Get recent comments by a user (for spam check)
 */
function getRecentCommentsByUser(authorTokenId, limit = 5) {
    const commentsData = loadComments();
    const allComments = [];

    // Flatten all comments to search by user
    Object.values(commentsData).forEach(rumorComments => {
        rumorComments.forEach(comment => {
            if (comment.authorTokenId === authorTokenId) {
                allComments.push(comment);
            }
        });
    });

    // Sort by date descending
    return allComments
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, limit);
}

module.exports = {
    createComment,
    getCommentsForRumor,
    getRecentCommentsByUser
};
