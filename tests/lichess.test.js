import test from 'node:test';
import assert from 'node:assert/strict';
import {Chess} from 'chess.js';
import {branchFen,canBranch,lichessAnalysisUrl,analysisAction} from '../src/lichess.js';
import {moveEntry} from '../src/history.js';
import {PuzzleRunner} from '../src/runner.js';
import {puzzles} from '../src/content.js';

const start='r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3';

test('analysis link uses underscores and the solver orientation',()=>{
 assert.equal(lichessAnalysisUrl(start,'w'),'https://lichess.org/analysis/r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R_w_KQkq_-_2_3?color=white');
 assert.match(lichessAnalysisUrl(start,'b'),/\?color=black$/);
});

test('branch position follows the reviewed move, the start, or the live board',()=>{
 const chess=new Chess(start);
 const good=moveEntry(chess.move('Bc4'),'good'),reply=moveEntry(chess.move('Nf6'),'reply');
 const entries=[good,reply];
 assert.equal(branchFen({puzzleFen:start,entries,reviewIndex:null,liveFen:'live'}),'live');
 assert.equal(branchFen({puzzleFen:start,entries,reviewIndex:-1,liveFen:'live'}),start);
 // Reviewing the solver's own move gives the position before the book reply, with the opponent to move.
 const beforeReply=branchFen({puzzleFen:start,entries,reviewIndex:0,liveFen:'live'});
 assert.equal(beforeReply,good.after);assert.equal(beforeReply.split(' ')[1],'b');
 assert.equal(branchFen({puzzleFen:start,entries,reviewIndex:1,liveFen:'live'}),reply.after);
});

test('branching is offered only for legal, unfinished, full-board positions',()=>{
 const full={fen:start};
 assert.equal(canBranch(full,start),true);
 assert.equal(canBranch({...full,diagram:true},start),false);
 assert.equal(canBranch(full,'4k3/8/8/8/8/8/8/8 w - - 0 1'),false);
 assert.equal(canBranch(full,'not a fen'),false);
 assert.equal(canBranch(full,'7k/6Q1/6K1/8/8/8/8/8 b - - 0 1'),false);
 assert.equal(canBranch(full,'7k/8/6QK/8/8/8/8/8 b - - 0 1'),false);
});

test('every built-in full-board puzzle can branch from its start and its wrong-move snapshot',()=>{
 for(const p of puzzles.filter(p=>!p.diagram)){
  assert.equal(canBranch(p,p.fen),true,p.id);
  const runner=new PuzzleRunner(p);
  const wrong=runner.chess.moves({verbose:true}).find(m=>m.san!==runner.nextMove());
  if(!wrong)continue;
  const result=runner.play(wrong.from,wrong.to,wrong.promotion);
  const after=new Chess(result.move.after);
  assert.equal(canBranch(p,result.move.after),!(after.isCheckmate()||after.isStalemate()||after.isInsufficientMaterial()),p.id);
 }
});

test('analysis action labels follow what the board shows',()=>{
 const p={fen:start},chess=new Chess(start);
 const good=moveEntry(chess.move('Bc4'),'good'),reply=moveEntry(chess.move('Nf6'),'reply');
 assert.equal(analysisAction({puzzle:{...p,diagram:true},fen:start,reviewed:null}),null);
 assert.deepEqual(analysisAction({puzzle:p,fen:start,reviewed:null}),{label:'电脑分析',url:lichessAnalysisUrl(start,'w')});
 assert.deepEqual(analysisAction({puzzle:p,fen:good.after,reviewed:good}),{label:'看电脑怎么应',url:lichessAnalysisUrl(good.after,'w')});
 assert.equal(analysisAction({puzzle:p,fen:reply.after,reviewed:reply}).label,'电脑分析');
 const black={fen:'4k3/8/8/8/8/8/4P3/4K3 b - - 0 1'};
 assert.match(analysisAction({puzzle:black,fen:black.fen,reviewed:null}).url,/color=black$/);
 assert.deepEqual(analysisAction({puzzle:p,fen:'7k/6Q1/6K1/8/8/8/8/8 b - - 0 1',reviewed:null}),{label:'已结束',url:null});
});
