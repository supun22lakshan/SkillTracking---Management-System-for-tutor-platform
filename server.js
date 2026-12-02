const express=require('express');
const mongoose=require('mongoose');
const bcrypt=require('bcryptjs');
const jwt=require('jsonwebtoken');
const helmet=require('helmet');
const rateLimit=require('express-rate-limit');
const path=require('path');
const {levelFromPercentage}=require('./lib/assessment');
const app=express(),PORT=Number(process.env.PORT)||5000;
const production=process.env.NODE_ENV==='production';
app.disable('x-powered-by');
app.use(helmet({contentSecurityPolicy:false}));
app.use(express.json({limit:'30kb'}));
app.use(express.static(path.join(__dirname,'public')));
app.use('/api/auth',rateLimit({windowMs:15*60*1000,limit:30,standardHeaders:true,legacyHeaders:false}));

const userSchema=new mongoose.Schema({
 name:{type:String,required:true,trim:true,maxlength:80},
 email:{type:String,required:true,unique:true,lowercase:true,trim:true},
 passwordHash:{type:String,required:true,select:false},
 role:{type:String,enum:['student','tutor'],default:'student'},
 tutorCode:{type:String,uppercase:true,trim:true,default:''},
 createdAt:{type:Date,default:Date.now}
});
const questionSchema=new mongoose.Schema({
 subject:{type:String,required:true,index:true},topic:{type:String,required:true,index:true},
 level:{type:String,enum:['beginner','developing','proficient','advanced'],required:true,index:true},
 prompt:{type:String,required:true},options:[{type:String,required:true}],
 answerIndex:{type:Number,required:true,select:false},explanation:{type:String,default:''},active:{type:Boolean,default:true}
});
const attemptSchema=new mongoose.Schema({
 student:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},
 subject:{type:String,required:true},topic:{type:String,required:true},targetLevel:{type:String,required:true},
 questions:[{question:{type:mongoose.Schema.Types.ObjectId,ref:'Question'},selectedIndex:Number,correct:Boolean}],
 score:{type:Number,required:true},total:{type:Number,required:true},percentage:{type:Number,required:true},
 achievedLevel:{type:String,required:true},completedAt:{type:Date,default:Date.now}
});
const activitySchema=new mongoose.Schema({
 student:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},
 title:{type:String,required:true,trim:true,maxlength:100},subject:{type:String,trim:true,default:'General'},
 minutes:{type:Number,min:1,max:600,default:30},completedAt:{type:Date,default:Date.now}
});
const User=mongoose.model('User',userSchema),Question=mongoose.model('Question',questionSchema),Attempt=mongoose.model('Attempt',attemptSchema),Activity=mongoose.model('Activity',activitySchema);
const bank=[
['ICT','Computer Fundamentals','beginner','Which component is known as the brain of a computer?',['CPU','Monitor','Keyboard','Printer'],0,'The CPU processes instructions and controls operations.'],
['ICT','Computer Fundamentals','beginner','Which device is primarily used to enter text?',['Monitor','Keyboard','Speaker','Projector'],1,'A keyboard is an input device.'],
['ICT','Computer Fundamentals','developing','Which memory loses its contents when power is switched off?',['ROM','SSD','RAM','Flash drive'],2,'RAM is volatile memory.'],
['ICT','Computer Fundamentals','proficient','What is the main purpose of an operating system?',['Create websites','Manage hardware and software resources','Increase screen size','Replace the CPU'],1,'An operating system manages resources and provides services to applications.'],
['ICT','Computer Fundamentals','advanced','Which statement best describes virtual memory?',['A replacement for the CPU','Disk space used to extend the apparent address space','A type of ROM','A graphics setting'],1,'Virtual memory supports memory management by mapping addresses to physical memory and storage.'],
['Programming','Programming Logic','beginner','Which structure repeats a block of code while a condition is true?',['Loop','Variable','Comment','Class'],0,'Loops repeat statements while a condition holds.'],
['Programming','Programming Logic','beginner','Which symbol commonly starts a single-line comment in JavaScript?',['<!--','//','##','**'],1,'JavaScript single-line comments begin with //.'],
['Programming','Programming Logic','developing','What is the value of 3 + 2 * 4 using normal operator precedence?',['20','14','24','11'],3,'Multiplication is evaluated before addition: 3 + 8 = 11.'],
['Programming','Programming Logic','proficient','What does a function return when no return statement is executed in JavaScript?',['null','0','undefined','false'],2,'A JavaScript function without a return statement returns undefined.'],
['Programming','Programming Logic','advanced','What is the time complexity of binary search on a sorted array?',['O(n)','O(log n)','O(n²)','O(1)'],1,'The search interval is halved on each iteration.'],
['Database','Database Fundamentals','beginner','What does a database store?',['Organised data','Only images','Only programs','Electricity'],0,'A database stores organised information for retrieval and management.'],
['Database','Database Fundamentals','beginner','Which SQL command retrieves data?',['GET','SELECT','PULL','OPEN'],1,'SELECT retrieves rows from tables or views.'],
['Database','Database Fundamentals','developing','What is a primary key?',['A duplicate field','A field that uniquely identifies each row','A table caption','A backup file'],1,'A primary key uniquely identifies a record.'],
['Database','Database Fundamentals','proficient','Which SQL clause filters grouped results?',['WHERE','ORDER BY','HAVING','JOIN'],2,'HAVING filters groups after aggregation.'],
['Database','Database Fundamentals','advanced','What does database normalisation primarily reduce?',['Data integrity','Redundancy and update anomalies','Query capability','Security'],1,'Normalisation reduces redundancy and update anomalies.'],
['Mathematics','Algebra','beginner','Solve: x + 5 = 12.',['5','6','7','8'],2,'Subtract 5 from both sides to get x = 7.'],
['Mathematics','Algebra','developing','Simplify: 3a + 2a.',['5','5a','6a','a'],1,'Like terms combine: 3a + 2a = 5a.'],
['Mathematics','Algebra','proficient','Solve: 2x - 6 = 10.',['2','6','8','10'],2,'Add 6 and divide by 2 to get x = 8.'],
['Mathematics','Algebra','advanced','If f(x)=x²-3x, what is f(4)?',['4','8','12','16'],0,'16 - 12 = 4.'],
['Mathematics','Algebra','advanced','Which is the factorisation of x² - 9?',['(x-9)(x+1)','(x-3)(x+3)','(x-3)²','(x+9)(x-1)'],1,'This is a difference of squares: x² - 3².']
].map(([subject,topic,level,prompt,options,answerIndex,explanation])=>({subject,topic,level,prompt,options,answerIndex,explanation}));
const levels=['beginner','developing','proficient','advanced'];
const sign=user=>jwt.sign({sub:user._id.toString(),role:user.role},process.env.JWT_SECRET,{expiresIn:'7d'});
async function auth(req,res,next){
 const h=req.headers.authorization||'',token=h.startsWith('Bearer ')?h.slice(7):'';
 if(!token)return res.status(401).json({message:'Please sign in to continue.'});
 try{const p=jwt.verify(token,process.env.JWT_SECRET);req.user=await User.findById(p.sub).select('-passwordHash');if(!req.user)return res.status(401).json({message:'Account not found.'});next();}
 catch{return res.status(401).json({message:'Your session is invalid or expired. Please sign in again.'});}
}
const role=name=>(req,res,next)=>req.user.role===name?next():res.status(403).json({message:'You do not have permission to access this feature.'});
app.get('/api/health',(_req,res)=>res.json({success:true,service:'SkillTracking API',database:mongoose.connection.readyState===1?'connected':'disconnected'}));
app.post('/api/auth/register',async(req,res,next)=>{try{
 const {name,email,password,role:accountRole='student'}=req.body||{};
 if(!name||!email||!password)return res.status(400).json({message:'Name, email and password are required.'});
 if(String(name).trim().length<2||String(password).length<8)return res.status(400).json({message:'Enter a valid name and a password with at least 8 characters.'});
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email)))return res.status(400).json({message:'Enter a valid email address.'});
 if(!['student','tutor'].includes(accountRole))return res.status(400).json({message:'Choose a valid account type.'});
 const normalEmail=String(email).trim().toLowerCase();if(await User.exists({email:normalEmail}))return res.status(409).json({message:'An account with this email already exists.'});
 const user=await User.create({name:String(name).trim(),email:normalEmail,passwordHash:await bcrypt.hash(password,12),role:accountRole});
 res.status(201).json({token:sign(user),user:{id:user._id,name:user.name,email:user.email,role:user.role,tutorCode:user.tutorCode}});
 }catch(e){next(e);}});
app.post('/api/auth/login',async(req,res,next)=>{try{
 const {email,password}=req.body||{};if(!email||!password)return res.status(400).json({message:'Email and password are required.'});
 const user=await User.findOne({email:String(email).trim().toLowerCase()}).select('+passwordHash');
 if(!user||!(await bcrypt.compare(password,user.passwordHash)))return res.status(401).json({message:'Email or password is incorrect.'});
 res.json({token:sign(user),user:{id:user._id,name:user.name,email:user.email,role:user.role,tutorCode:user.tutorCode}});
 }catch(e){next(e);}});
app.get('/api/auth/me',auth,(req,res)=>res.json({user:{id:req.user._id,name:req.user.name,email:req.user.email,role:req.user.role,tutorCode:req.user.tutorCode}}));
app.get('/api/catalog',async(_req,res,next)=>{try{const [subjects,topics]=await Promise.all([Question.distinct('subject'),Question.distinct('topic')]);res.json({subjects:subjects.sort(),topics:topics.sort(),levels});}catch(e){next(e);}});
app.post('/api/assessments/generate',auth,role('student'),async(req,res,next)=>{try{
 const {subject,topic,level='beginner',count=5}=req.body||{};if(!subject||!topic||!levels.includes(level))return res.status(400).json({message:'Choose a subject, topic and valid skill level.'});
 const size=Math.min(10,Math.max(3,Number(count)||5));
 let qs=await Question.find({subject,topic,level,active:true}).select('prompt options level topic subject').limit(size);
 if(qs.length<size){const extra=await Question.find({subject,topic,active:true,_id:{$nin:qs.map(q=>q._id)}}).select('prompt options level topic subject').limit(size-qs.length);qs=qs.concat(extra);}
 if(!qs.length)return res.status(404).json({message:'No questions are available for this topic yet.'});
 res.json({assessment:{subject,topic,targetLevel:level,questionCount:qs.length,questions:qs.map(q=>({id:q._id,prompt:q.prompt,options:q.options,level:q.level}))}});
 }catch(e){next(e);}});
app.post('/api/assessments/submit',auth,role('student'),async(req,res,next)=>{try{
 const {subject,topic,targetLevel,answers}=req.body||{};if(!subject||!topic||!levels.includes(targetLevel)||!Array.isArray(answers)||!answers.length)return res.status(400).json({message:'Assessment submission is incomplete.'});
 const qs=await Question.find({_id:{$in:answers.map(a=>a.questionId)},active:true}).select('+answerIndex');
 if(qs.length!==answers.length||qs.some(q=>q.subject!==subject||q.topic!==topic))return res.status(400).json({message:'One or more questions are invalid for this assessment. Generate a new assessment.'});
 const map=new Map(qs.map(q=>[q._id.toString(),q]));
 const evaluated=answers.map(a=>{const q=map.get(String(a.questionId)),selected=Number(a.selectedIndex);return{question:q._id,selectedIndex:Number.isInteger(selected)?selected:-1,correct:selected===q.answerIndex};});
 const score=evaluated.filter(a=>a.correct).length,percentage=Math.round(score/evaluated.length*100),achievedLevel=levelFromPercentage(percentage);
 const attempt=await Attempt.create({student:req.user._id,subject,topic,targetLevel,questions:evaluated,score,total:evaluated.length,percentage,achievedLevel});
 res.status(201).json({result:{id:attempt._id,score,total:attempt.total,percentage,achievedLevel,completedAt:attempt.completedAt,feedback:percentage>=85?'Excellent work. You demonstrated strong understanding.':percentage>=70?'Good progress. Review missed questions to strengthen your skills.':percentage>=45?'You are developing. Practise the topic and try another assessment.':'Start with the fundamentals, review the explanations and try again.'},review:evaluated.map(a=>{const q=map.get(a.question.toString());return{prompt:q.prompt,options:q.options,selectedIndex:a.selectedIndex,correctIndex:q.answerIndex,correct:a.correct,explanation:q.explanation};})});
 }catch(e){next(e);}});
app.get('/api/progress',auth,role('student'),async(req,res,next)=>{try{
 const [attempts,activities]=await Promise.all([Attempt.find({student:req.user._id}).sort({completedAt:-1}).limit(100).select('-questions'),Activity.find({student:req.user._id}).sort({completedAt:-1}).limit(100)]);
 const topics={};attempts.forEach(a=>{const key=a.subject+' · '+a.topic;if(!topics[key])topics[key]={topic:key,attempts:0,best:0,latest:0,level:'beginner'};const t=topics[key];t.attempts++;t.best=Math.max(t.best,a.percentage);if(t.latest===0){t.latest=a.percentage;t.level=a.achievedLevel;}});
 const average=attempts.length?Math.round(attempts.reduce((s,a)=>s+a.percentage,0)/attempts.length):0;
 res.json({summary:{attempts:attempts.length,activities:activities.length,average,overallLevel:levelFromPercentage(average)},topics:Object.values(topics),attempts,activities});
 }catch(e){next(e);}});
app.post('/api/activities',auth,role('student'),async(req,res,next)=>{try{
 const {title,subject='General',minutes=30}=req.body||{};if(!title||String(title).trim().length<2)return res.status(400).json({message:'Enter an activity name.'});
 const activity=await Activity.create({student:req.user._id,title:String(title).trim(),subject:String(subject).trim(),minutes:Number(minutes)||30});res.status(201).json({activity});
 }catch(e){next(e);}});
app.post('/api/tutor/code',auth,role('tutor'),async(req,res,next)=>{try{
 if(req.user.tutorCode)return res.json({tutorCode:req.user.tutorCode});
 req.user.tutorCode='TUTOR'+req.user._id.toString().slice(-6).toUpperCase();await req.user.save();res.json({tutorCode:req.user.tutorCode});
 }catch(e){next(e);}});
app.post('/api/student/link-tutor',auth,role('student'),async(req,res,next)=>{try{
 const code=String(req.body.tutorCode||'').trim().toUpperCase(),tutor=await User.findOne({role:'tutor',tutorCode:code});
 if(!tutor)return res.status(404).json({message:'Tutor code not found.'});
 req.user.tutorCode=code;await req.user.save();res.json({message:'Your progress is now linked to '+tutor.name+'.'});
 }catch(e){next(e);}});
app.get('/api/tutor/students',auth,role('tutor'),async(req,res,next)=>{try{
 const students=await User.find({role:'student',tutorCode:req.user.tutorCode}).select('name email createdAt'),ids=students.map(s=>s._id);
 const attempts=await Attempt.find({student:{$in:ids}}).sort({completedAt:-1}).select('student subject topic score total percentage achievedLevel completedAt');
 res.json({students:students.map(s=>({id:s._id,name:s.name,email:s.email,attempts:attempts.filter(a=>a.student.toString()===s._id.toString())}))});
 }catch(e){next(e);}});
app.get('/api/export/results',auth,role('student'),async(req,res,next)=>{try{
 const rows=await Attempt.find({student:req.user._id}).sort({completedAt:-1}).lean();
 const csv=['Subject,Topic,Score,Total,Percentage,Level,Completed At',...rows.map(a=>[a.subject,a.topic,a.score,a.total,a.percentage,a.achievedLevel,a.completedAt.toISOString()].map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(','))].join('\n');
 res.setHeader('Content-Type','text/csv');res.setHeader('Content-Disposition','attachment; filename="skilltracking-results.csv"');res.send(csv);
 }catch(e){next(e);}});
app.get('*',(req,res)=>res.sendFile(path.join(__dirname,'public','index.html')));
app.use((err,_req,res,_next)=>{console.error(err);if(err.code===11000)return res.status(409).json({message:'That email is already registered.'});res.status(500).json({message:production?'Something went wrong. Please try again later.':err.message});});
async function start(){
 if(!process.env.MONGODB_URI)throw new Error('MONGODB_URI is required. Add your MongoDB Atlas connection string in Render environment variables.');
 if(!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32)throw new Error('JWT_SECRET is required and must contain at least 32 characters.');
 await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:10000});
 if(await Question.countDocuments()===0)await Question.insertMany(bank);
 app.listen(PORT,'0.0.0.0',()=>console.log('SkillTracking API listening on port '+PORT));
}
if(require.main===module)start().catch(e=>{console.error('Startup failed:',e.message);process.exit(1);});
module.exports={app,levelFromPercentage};