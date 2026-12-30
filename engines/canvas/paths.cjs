const path=require('path');

const ROOT=path.resolve(__dirname,'../..');
const SEGMENT=/^[A-Za-z0-9][A-Za-z0-9_-]*$/;

function validId(id){
  return typeof id==='string'&&id.split('/').every(part=>SEGMENT.test(part));
}

function episodeDir(id){
  if(!validId(id))throw new Error(`Invalid episode path: ${id}`);
  return path.join(ROOT,'videos',...id.split('/'));
}

module.exports={validId,episodeDir};
