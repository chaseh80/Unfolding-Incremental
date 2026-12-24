// The locks that are played on a board of their own. The world underneath
// carries on as usual, so trying one costs nothing. Cinder's lock is the
// exception: it is played in the world itself (src/worlds/cinder.js).
//
// Each board is plain data, kept in the save, and each file has the same four:
//   start(help)            a new board; help is 1 for every 5 stars owned in the world's wheel
//   act(board, move, ...)  one move; false if it can't be made
//   done(board), lost(board)
import * as tidewater from './tidewater.js';
import * as grove from './grove.js';
import * as clockwork from './clockwork.js';
import * as hollow from './hollow.js';
import * as stormfront from './stormfront.js';

export const BOARDS = { tidewater, grove, clockwork, hollow, stormfront };
