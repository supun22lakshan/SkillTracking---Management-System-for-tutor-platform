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
 profile:{phone:{type:String,trim:true,default:''},location:{type:String,trim:true,default:''},bio:{type:String,trim:true,default:''},educationLevel:{type:String,trim:true,default:''}},
 tutorProfile:{headline:{type:String,trim:true,default:''},bio:{type:String,trim:true,default:''},subjects:{type:[String],default:[]},teachingLevels:{type:[String],default:[]},hourlyRate:{type:Number,min:0,default:0},location:{type:String,trim:true,default:''},photoUrl:{type:String,trim:true,default:''},isPublished:{type:Boolean,default:false},availability:[{day:String,start:String,end:String}]},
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
const bookingSchema=new mongoose.Schema({student:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},tutor:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},subject:{type:String,required:true},scheduledAt:{type:Date,required:true},durationMinutes:{type:Number,enum:[30,60,90,120],default:60},agreedRate:{type:Number,required:true,min:0},status:{type:String,enum:['pending','accepted','completed','cancelled'],default:'pending'},createdAt:{type:Date,default:Date.now}});
const User=mongoose.model('User',userSchema),Question=mongoose.model('Question',questionSchema),Attempt=mongoose.model('Attempt',attemptSchema),Activity=mongoose.model('Activity',activitySchema),Booking=mongoose.model('Booking',bookingSchema);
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
 // Include both legacy code-linked learners and learners who have requested a class
 // with this tutor, so marketplace bookings also create a useful learning connection.
 const [linked,booked]=await Promise.all([
  req.user.tutorCode
   ? User.find({role:'student',tutorCode:req.user.tutorCode}).select('name email createdAt profile')
   : Promise.resolve([]),
  Booking.distinct('student',{tutor:req.user._id,status:{$in:['pending','accepted','completed']}})
 ]);
 const byId=new Map(linked.map(s=>[s._id.toString(),s]));
 const bookedStudents=await User.find({_id:{$in:booked},role:'student'}).select('name email createdAt profile');
 bookedStudents.forEach(s=>byId.set(s._id.toString(),s));
 const students=[...byId.values()],ids=students.map(s=>s._id);
 const attempts=await Attempt.find({student:{$in:ids}}).sort({completedAt:-1}).select('student subject topic score total percentage achievedLevel completedAt');
 res.json({students:students.map(s=>({id:s._id,name:s.name,email:s.email,educationLevel:s.profile?.educationLevel||'',attempts:attempts.filter(a=>a.student.toString()===s._id.toString())}))});
 }catch(e){next(e);}});

// Profile management
app.get('/api/profile',auth,(req,res)=>res.json({profile:{id:req.user._id,name:req.user.name,email:req.user.email,role:req.user.role,...(req.user.profile||{})}}));
app.put('/api/profile',auth,async(req,res,next)=>{try{
 const {name,phone='',location='',bio='',educationLevel=''}=req.body||{};
 if(!name||String(name).trim().length<2)return res.status(400).json({message:'Enter a valid name.'});
 req.user.name=String(name).trim();req.user.profile={phone:String(phone).trim().slice(0,30),location:String(location).trim().slice(0,100),bio:String(bio).trim().slice(0,600),educationLevel:String(educationLevel).trim().slice(0,80)};
 await req.user.save();res.json({profile:{id:req.user._id,name:req.user.name,email:req.user.email,role:req.user.role,...(req.user.profile||{})}});
}catch(e){next(e);}});
app.delete('/api/profile',auth,async(req,res,next)=>{try{
 const {password}=req.body||{},account=await User.findById(req.user._id).select('+passwordHash');
 if(!password||!await bcrypt.compare(password,account.passwordHash))return res.status(401).json({message:'Enter your current password to close this account.'});
 await Promise.all([Attempt.deleteMany({student:account._id}),Activity.deleteMany({student:account._id}),Booking.deleteMany({$or:[{student:account._id},{tutor:account._id}]}),...(account.role==='tutor'&&account.tutorCode?[User.updateMany({tutorCode:account.tutorCode},{$set:{tutorCode:''}})]:[])]);
 await User.deleteOne({_id:account._id});res.json({success:true,message:'Account closed.'});
}catch(e){next(e);}});
app.get('/api/tutors',async(req,res,next)=>{try{
 const {subject,level,day,minPrice,maxPrice}=req.query,query={role:'tutor','tutorProfile.isPublished':true};
 if(subject)query['tutorProfile.subjects']={$regex:String(subject),$options:'i'};
 if(level)query['tutorProfile.teachingLevels']=String(level);
 if(day||req.query.time){const slotQuery={};if(day)slotQuery.day=String(day);if(req.query.time){const t=String(req.query.time);if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(t))return res.status(400).json({message:'Enter a valid availability time.'});slotQuery.start={$lte:t};slotQuery.end={$gt:t};}query['tutorProfile.availability']={$elemMatch:slotQuery};}
 if(minPrice||maxPrice){const min=Number(minPrice),max=Number(maxPrice);if((minPrice&&(!Number.isFinite(min)||min<0))||(maxPrice&&(!Number.isFinite(max)||max<0))||(minPrice&&maxPrice&&min>max))return res.status(400).json({message:'Enter a valid tutor price range.'});query['tutorProfile.hourlyRate']={...(minPrice?{$gte:min}:{}),...(maxPrice?{$lte:max}:{})};}
 const tutors=await User.find(query).select('name tutorProfile').limit(60).lean();
 res.json({tutors:tutors.map(t=>({id:t._id,name:t.name,profile:t.tutorProfile}))});
}catch(e){next(e);}});
app.get('/api/tutor/profile',auth,role('tutor'),(req,res)=>res.json({profile:req.user.tutorProfile||null}));
app.put('/api/tutor/profile',auth,role('tutor'),async(req,res,next)=>{try{
 const {headline,bio,subjects,teachingLevels,hourlyRate,location='',photoUrl='',availability=[]}=req.body||{};
 const cleanSubjects=Array.isArray(subjects)?[...new Map(subjects.map(x=>String(x).trim()).filter(Boolean).map(x=>[x.toLowerCase(),x.slice(0,60)])).values()].slice(0,12):[];
 const cleanLevels=Array.isArray(teachingLevels)?[...new Set(teachingLevels.filter(x=>['School level','University level',"Master's level"].includes(x)))]:[];
 const rate=Number(hourlyRate),cleanPhotoUrl=String(photoUrl).trim().slice(0,500);
 if(!headline||String(headline).trim().length<8||!bio||String(bio).trim().length<30)return res.status(400).json({message:'Add a clear headline and at least 30 characters about your teaching.'});
 if(!cleanSubjects.length||!cleanLevels.length||!Number.isFinite(rate)||rate<1||rate>100000)return res.status(400).json({message:'Add at least one subject, teaching level and a valid hourly rate.'});
 if(!Array.isArray(availability)||availability.length>30)return res.status(400).json({message:'Please review your availability entries.'});
 const validDays=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
 const cleanAvailability=availability.map(a=>({day:String(a.day),start:String(a.start),end:String(a.end)}));
 if(cleanAvailability.some(a=>!validDays.includes(a.day)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(a.start)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(a.end)||a.start>=a.end))return res.status(400).json({message:'Check each availability day and time range.'});
 for(const day of validDays){
  const slots=cleanAvailability.filter(a=>a.day===day).sort((a,b)=>a.start.localeCompare(b.start));
  if(slots.some((slot,index)=>index>0&&slot.start<slots[index-1].end))return res.status(400).json({message:'Availability times on '+day+' overlap. Please adjust them before saving.'});
 }
 if(cleanPhotoUrl){try{const parsed=new URL(cleanPhotoUrl);if(!['http:','https:'].includes(parsed.protocol))throw new Error();}catch{return res.status(400).json({message:'Enter a valid public photo URL starting with http:// or https://.'});}}
 req.user.tutorProfile={headline:String(headline).trim().slice(0,100),bio:String(bio).trim().slice(0,1200),subjects:cleanSubjects,teachingLevels:cleanLevels,hourlyRate:rate,location:String(location).trim().slice(0,100),photoUrl:cleanPhotoUrl,availability:cleanAvailability,isPublished:req.user.tutorProfile?.isPublished||false};
 await req.user.save();res.json({profile:req.user.tutorProfile});
}catch(e){next(e);}});
app.patch('/api/tutor/profile/publish',auth,role('tutor'),async(req,res,next)=>{try{
 const publish=Boolean(req.body?.isPublished),p=req.user.tutorProfile||{};
 if(publish&&(!p.headline||!p.bio||!p.subjects?.length||!p.teachingLevels?.length||!p.hourlyRate||!p.availability?.length))return res.status(400).json({message:'Complete your tutor profile and add availability before publishing.'});
 p.isPublished=publish;req.user.tutorProfile=p;await req.user.save();res.json({profile:req.user.tutorProfile});
}catch(e){next(e);}});
app.delete('/api/tutor/profile',auth,role('tutor'),async(req,res,next)=>{try{
 req.user.tutorProfile={headline:'',bio:'',subjects:[],teachingLevels:[],hourlyRate:0,location:'',photoUrl:'',availability:[],isPublished:false};await req.user.save();res.json({success:true});
}catch(e){next(e);}});
app.post('/api/bookings',auth,role('student'),async(req,res,next)=>{try{
 const {tutorId,subject,scheduledAt,durationMinutes=60}=req.body||{},duration=Number(durationMinutes),when=new Date(scheduledAt),requestedSubject=String(subject||'').trim();
 if(!tutorId||!mongoose.Types.ObjectId.isValid(String(tutorId))||!requestedSubject||requestedSubject.length>60||!Number.isFinite(when.getTime())||when<=new Date()||![30,60,90,120].includes(duration))return res.status(400).json({message:'Choose a valid tutor, subject, future date, time and class duration.'});
 const tutor=await User.findOne({_id:tutorId,role:'tutor','tutorProfile.isPublished':true});
 if(!tutor)return res.status(404).json({message:'This tutor is not currently available for booking.'});
 if(!(tutor.tutorProfile.subjects||[]).some(value=>value.toLowerCase()===requestedSubject.toLowerCase()))return res.status(400).json({message:'Choose one of the subjects listed on this tutor’s profile.'});
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Colombo',weekday:'long',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(when);
 const day=parts.find(p=>p.type==='weekday')?.value,time=parts.find(p=>p.type==='hour')?.value+':'+parts.find(p=>p.type==='minute')?.value;
 const slot=tutor.tutorProfile.availability.find(a=>a.day===day&&a.start<=time&&a.end>=time);
 if(!slot)return res.status(400).json({message:'The selected time is outside this tutor’s published availability.'});
 const minutes=value=>Number(value.slice(0,2))*60+Number(value.slice(3));
 if(minutes(time)+duration>minutes(slot.end))return res.status(400).json({message:'The selected class duration extends beyond the tutor’s available time slot.'});
 const nearby=await Booking.find({tutor:tutor._id,status:{$in:['pending','accepted']},scheduledAt:{$lt:new Date(when.getTime()+duration*60000),$gt:new Date(when.getTime()-120*60000)}}).select('scheduledAt durationMinutes');
 const overlap=nearby.some(b=>when.getTime()<b.scheduledAt.getTime()+b.durationMinutes*60000&&b.scheduledAt.getTime()<when.getTime()+duration*60000);
 if(overlap)return res.status(409).json({message:'This tutor already has a class request during that time. Please choose another slot.'});
 const booking=await Booking.create({student:req.user._id,tutor:tutor._id,subject:requestedSubject,scheduledAt:when,durationMinutes:duration,agreedRate:Math.round(tutor.tutorProfile.hourlyRate*duration/60)});
 res.status(201).json({booking:{id:booking._id,status:booking.status}});
}catch(e){next(e);}});
app.get('/api/bookings',auth,async(req,res,next)=>{try{
 const query=req.user.role==='tutor'?{tutor:req.user._id}:{student:req.user._id};
 const rows=await Booking.find(query).sort({scheduledAt:1}).populate('student','name').populate('tutor','name');
 res.json({bookings:rows.map(b=>({id:b._id,studentName:b.student?.name||'Student',tutorName:b.tutor?.name||'Tutor',subject:b.subject,scheduledAt:b.scheduledAt,durationMinutes:b.durationMinutes,agreedRate:b.agreedRate,status:b.status}))});
}catch(e){next(e);}});
app.patch('/api/bookings/:id',auth,async(req,res,next)=>{try{
 const {status}=req.body||{},booking=await Booking.findById(req.params.id);
 if(!booking)return res.status(404).json({message:'Booking not found.'});
 if(req.user.role==='tutor'&&booking.tutor.toString()===req.user._id.toString()){
  if(!['accepted','completed','cancelled'].includes(status)||booking.status==='completed'||booking.status==='cancelled')return res.status(400).json({message:'This booking cannot be changed to that status.'});
  if(status==='completed'&&booking.status!=='accepted')return res.status(400).json({message:'Accept the class request before marking it completed.'});
  if(status==='completed'&&new Date(booking.scheduledAt.getTime()+booking.durationMinutes*60000)>new Date())return res.status(400).json({message:'A class can only be marked completed after its scheduled end time.'});
 }else if(req.user.role==='student'&&booking.student.toString()===req.user._id.toString()){
  if(status!=='cancelled'||!['pending','accepted'].includes(booking.status))return res.status(403).json({message:'You can only cancel a pending or accepted class request.'});
 }else return res.status(403).json({message:'You do not have permission to update this booking.'});
 booking.status=status;await booking.save();res.json({booking:{id:booking._id,status:booking.status}});
}catch(e){next(e);}});
app.get('/api/tutor/earnings',auth,role('tutor'),async(req,res,next)=>{try{
 const [rows,count]=await Promise.all([Booking.aggregate([{$match:{tutor:req.user._id,status:'completed'}},{$group:{_id:null,total:{$sum:'$agreedRate'}}}]),Booking.countDocuments({tutor:req.user._id,status:'completed'})]);
 res.json({earnings:{completedClasses:count,total:rows[0]?.total||0,currency:'LKR',basis:'completed classes'}});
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