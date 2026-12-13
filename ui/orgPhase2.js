import {mount3d} from './org3d.js'
import {mountMechanism} from './orgMechanism.js'
import {mountStudy} from './orgStudy.js'
export function mount(root,page,ctx){
 if(page==='viewer'||page==='stereo')return mount3d(root,page==='stereo',ctx)
 if(page==='mechanisms')return mountMechanism(root)
 return mountStudy(root,page,ctx)
}
