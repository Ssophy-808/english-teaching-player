// Teacher-authored passages. Each question is paired with its own model answer.
// Early Book 1 prompts use Chinese so understanding an untaught question form
// is not a prerequisite for understanding the English text.
(function () {
  const bank = {};
  function add(book,unit,title,word,lines,rows) {
    const questions=rows.split("\n").map(row=>{
      const [prompt,expectedAnswer]=row.trim().split("|");
      return {prompt,expectedAnswer};
    });
    if(questions.length!==5 || questions.some(q=>!q.prompt || !q.expectedAnswer)) throw Error(title);
    bank["book-"+book+"/unit-"+unit]={title,word,passageLines:lines.split("|"),questions};
  }
  add(1,1,"Hello, Miss Lin","student","I am Miss Lin, your teacher.|Hello, I am Lumi.|I am a girl.|Hi, Lumi, I am Ludi.|I am a boy.|Hello, Ludi and Lumi!",`教室裡的老師叫什麼名字？|Miss Lin.
Miss Lin 怎麼介紹自己的身分？|I am your teacher.
向老師介紹自己的女孩叫什麼名字？|Lumi.
和 Lumi 打招呼的男孩是誰？|Ludi.
最後老師向哪兩個人打招呼？|Ludi and Lumi.`);
  add(1,2,"Meet My Family","sister","I am Lumi.|This is my mother.|Is that my father?|No, that is my brother.|He is Ludi.|My father is here now.",`誰在介紹家人？|Lumi.
Lumi 身旁的這位女性是誰？|Her mother.
一開始被誤認為爸爸的是誰？|Her brother.
男孩叫什麼名字？|Ludi.
最後出現的家人是誰？|Her father.`);
  add(1,3,"Seven Today","seven","I am Ludi.|Today is my birthday.|Am I six today?|No, I am seven now.|My sister Lumi is eight.|Happy birthday, Ludi!",`今天是誰的生日？|Ludi.
Ludi 今天還是六歲嗎？|No, he is not.
壽星現在幾歲？|He is seven.
哪位家人叫 Lumi？|His sister.
How old is Lumi?|She is eight.`);
  add(1,4,"A Chair for Ludi","tired","Ludi is not happy.|Are you sad, Ludi?|No, I am tired.|Here is a chair.|Thank you, Lumi.|Ludi is happy now.",`一開始誰不開心？|Ludi.
Is Ludi sad?|No, he is not.
How is Ludi before he sits?|He is tired.
Lumi 拿什麼給他？|A chair.
How is Ludi now?|He is happy.`);
  add(1,5,"A Pencil for Lumi","pencil","My pencil case is here.|My pencil is not here.|Is this a pencil, Ludi?|No, it is a pen.|Here is my pencil, Lumi.|Thank you, Ludi!",`Lumi 手邊有什麼收納用品？|A pencil case.
Lumi 在找什麼？|A pencil.
她拿來確認的是鉛筆嗎？|No, it is not.
What is it?|It is a pen.
誰最後提供了鉛筆？|Ludi.`);
  add(1,6,"Which Book Is Mine?","blue","Lumi, is this your book?|No, my book is blue.|This book is red.|Look, a blue book!|Yes, that is my book.|Thank you, Ludi.",`Who is looking for a book?|Lumi is.
What color is the first book?|It is red.
Is Lumi's book red?|No, it is not.
What color is her book?|It is blue.
是誰幫 Lumi 找書？|Ludi.`);
  add(1,7,"A Hat for My Sister","hat","This hat is for my sister.|Is it the red hat?|No, the red hat is mine.|Her hat is yellow.|Here is your hat, Ivy.|Thank you for my yellow hat!",`Who is the hat for?|It is for the sister.
Is the red hat for her?|No, it is not.
紅帽子是妹妹的還是說話者的？|It is my hat.
What color is Ivy's hat?|It is yellow.
What does Ivy get?|A yellow hat.`);
  add(1,8,"Behind the Horse","rabbit","Where is my white rabbit?|Is that my rabbit, Ludi?|No, that is a sheep.|Look behind the brown horse.|There is my little rabbit!|Thank you for your help.",`在找哪種小動物？|A rabbit.
What color is the missing animal?|It is white.
What animal looks like the rabbit?|It is a sheep.
What color is the horse?|It is brown.
最後在哪隻動物後面找到兔子？|Behind the horse.`);
  add(1,9,"Water at the Zoo","thirsty","We are at the zoo.|The monkeys are hungry.|Are you hungry too, Lumi?|No, I am thirsty.|Here is some water.|We are happy now.",`Where are the children?|At the zoo.
Which animals are hungry?|The monkeys are hungry.
Is Lumi hungry?|No, she is not.
How is Lumi before her drink?|She is thirsty.
What is the drink?|It is water.`);
  add(2,1,"A Hot Classroom","fan","Our classroom is hot with the window shut.|There is a fan on the teacher's table.|Ludi and I open the window.|Now our classroom is cool.",`How is the classroom at first?|It is hot.
Is the window open at first?|No, it is shut.
What is on the teacher's table?|There is a fan.
What do the children open?|They open the window.
Is the room still hot?|No, it is cool.`);
  add(2,2,"One More Book","book","There are eleven books on the table.|We need twelve books for our class.|Here is one more in my blue bag.|Now there is a book for everyone.",`Where are the eleven books?|They are on the table.
How many books are needed for the class?|Twelve books.
How many more books are needed?|One more book.
What color is the bag with the book?|It is blue.
最後每人都能拿到一本書嗎？|Yes, there is one for everyone.`);
  add(2,3,"The Last Robot","robot","Ten toy robots are on our table.|There are only nine boxes for the robots.|Ludi and I put one in each box.|We put the last robot in my bag.",`What toys are on the table?|They are robots.
How many robots are there?|There are ten robots.
Are there ten boxes?|No, there are nine.
How many robots are in each box?|There is one robot.
Where is the last robot?|It is in the school bag.`);
  add(2,4,"Fruit for Dad","grape|banana","These are my green grapes for Dad.|Those are my big yellow bananas for Mom.|We put Dad's grapes in his bag.|Now his fruit is ready.",`What are these?|They are grapes.
What are those?|They are bananas.
Who are the green grapes for?|They are for Dad.
What color is Mom's fruit?|It is yellow.
Where are Dad's grapes now?|They are in a bag.`);
  add(2,5,"Lumi's Lunch Bag","kiwi|orange","These small kiwis are for Lumi's lunch.|Those big oranges are for her brother.|We put two kiwis in Lumi's bag.|One orange is in his school bag.",`What are these?|They are kiwis.
What are those?|They are oranges.
How many kiwis are in Lumi's bag?|There are two kiwis.
Are the small fruits for her brother?|No, they are for Lumi.
弟弟帶幾顆柳橙上學？|One orange.`);
  add(2,6,"Our Class Song","sing","Lumi and I are ready to sing.|Ludi is shy, but he can dance.|We sing and he can dance with us.|Now all three of us are happy.",`準備唱歌的是幾個人？|Two children.
How is Ludi at first?|He is shy.
What can Ludi do with the singers?|He can dance.
Is Ludi alone?|No, he is with the singers.
How are the three children at the end?|They are happy.`);
  add(2,7,"Under My Chair","book","My book is not in my bag.|Ludi and I look under my desk.|There is my book under my chair!|Now the book is back in my bag.",`What is missing?|A book is missing.
Is it in the bag at first?|No, it is not.
找書時，誰和說故事的人在一起？|Ludi.
Where do the children find it?|It is under the chair.
Where is the book at the end?|It is in the bag.`);
  add(2,8,"Where Is Dad?","kitchen","Mom and I are in the kitchen.|We look for Dad in the living room.|Dad is in the bedroom with my brother.|Now we are all in the kitchen together.",`Where are Mom and the child at first?|They are in the kitchen.
Who are they looking for?|They are looking for Dad.
Is Dad waiting in the living room?|No, he is not.
Who is with Dad in the bedroom?|The child's brother is with Dad.
Where is everyone at the end?|Everyone is in the kitchen.`);
  add(2,9,"Our Zoo Picture","tiger","Lumi and I want one zoo picture together.|We both like zebras; I like tigers too.|We draw two zebras on our paper.|Our black and white picture is ready.",`What kind of picture do the children want?|They want a zoo picture.
除了斑馬，說故事的人還喜歡什麼？|Tigers.
What animals do both children like?|They both like zebras.
How many animals are in their picture?|There are two animals.
What colors are in the picture?|Black and white.`);
  add(3,1,"A Home for the Puppy","puppy","A small puppy is under our classroom table.|Lumi and I like puppies, but it is not ours.|Our friend Ivy is looking for her white puppy.|The puppy under the table is white.|Ivy calls it, and it runs to her.|Now Ivy and her puppy can go home together.",`Where is the puppy at first?|It is under the classroom table.
Do Lumi and the storyteller own the puppy?|No, they do not.
Who is looking for a pet?|Ivy is looking for her puppy.
What color is the missing puppy?|It is white.
Where does the puppy go when Ivy calls?|It runs to Ivy.`);
  add(3,2,"Pizza for Two","pizza","Lumi and Ludi want to have lunch together.|Lumi likes pizza, but Ludi wants chicken nuggets.|There are no chicken nuggets today.|Ludi likes pizza with French fries, too.|They get one big pizza and some French fries.|Now the two friends can share their lunch.",`What does Lumi like for lunch?|She likes pizza.
What does Ludi want at first?|He wants chicken nuggets.
Are there any chicken nuggets today?|No, there are none.
What does Ludi like with his pizza?|He likes French fries.
How many pizzas do the friends share?|They share one big pizza.`);
  add(3,3,"The Last Cup of Milk","milk","Lumi and her little brother are thirsty after school.|They both want milk with their bread.|There is only one cup of milk.|Lumi gives the milk to her little brother.|She finds some juice in the kitchen.|Now they both have a drink with their bread.",`How do the children feel after school?|They are thirsty.
What do both children want to drink at first?|They both want milk.
How many cups of milk are there?|There is only one cup.
Who drinks the milk?|Lumi's little brother drinks it.
Where does Lumi find her drink?|She finds it in the kitchen.`);
  add(3,4,"A Turn on the Bicycle","bicycle","Ludi wants a bicycle for his birthday.|There is a big box by his chair.|Inside is a blue bicycle, just for him.|His little sister wants to ride it, too.|Ludi rides first and then gives her a turn.|Now his sister is on the new bicycle.",`What does Ludi want for his birthday?|He wants a bicycle.
Where is the birthday box?|It is by his chair.
What color is his gift?|It is blue.
Who rides the bicycle first?|Ludi rides it first.
Who is on it at the end?|His little sister is on it.`);
  add(3,5,"Which Robot Is Mine?","hand","Lumi and Ben put their robots on one table.|Both robots have red heads and long arms.|Ben cannot find his name on his robot.|His robot has one hand, not two.|Lumi's robot has two hands.|Now Ben can take the right robot home.",`Where do the children put their robots?|They put them on one table.
What color are both heads?|They are red.
Are the robots' arms short?|No, they are long.
How many hands does Ben's robot have?|It has one hand.
Whose robot has two hands?|Lumi's robot has two hands.`);
  add(3,6,"Two Girls at the Door","long hair","Ludi wants to give a book to Ivy.|Two girls are at the classroom door.|Both girls have long brown hair.|Ivy has curly hair, but Lisa has straight hair.|Ludi gives his book to the girl with curly hair.|Ivy opens the book and smiles.",`What does Ludi want to give Ivy?|He wants to give her a book.
Where are the two girls?|They are at the classroom door.
What color is their hair?|It is brown.
Which girl has straight hair?|Lisa has straight hair.
Who gets Ludi's book?|Ivy gets the book.`);
  add(3,7,"A Ball for the Game","basketball","After school, Lumi and Ludi want to play basketball.|Ludi has a soccer ball, but no basketball.|“I like to play basketball, too!” says Ivy.|She has a basketball in her school bag.|“Can I play with you?” she asks.|Now all three friends play basketball with Ivy’s ball.",`What do Lumi and Ludi want to play after school?|They want to play basketball.
Does Ludi have the ball they need?|No, he has a soccer ball.
What does Ivy like to play?|She likes to play basketball.
Where is Ivy's basketball before the game?|It is in her school bag.
Who plays with Lumi and Ludi in the end?|Ivy plays with them.`);
  add(3,8,"A Kite for Saturday","fly a kite","It is Saturday and Ivy wants to fly her kite.|Her kite is not in her school bag.|Ludi looks under the table and finds it.|He gives the kite to Ivy.|Ivy flies it while Ludi rides his bike.|On Sunday they want to fly it together.",`What day does Ivy look for her kite?|It is Saturday.
Is the kite in Ivy's school bag?|No, it is not.
Where does Ludi find it?|He finds it under the table.
What does Ludi do while Ivy flies her kite?|He rides his bike.
What do they want to do on Sunday?|They want to fly the kite together.`);
  add(3,9,"Rain on Sunday","rainy","On Sunday, Ben and Ivy want to go fishing.|They have their hats and are ready to go.|At the door they see the rain.|Ben does not like to go fishing on rainy days.|Ivy has a new book about fish.|They stay home and read it together.",`What do Ben and Ivy plan to do?|They want to go fishing.
What do they have ready to wear?|They have their hats.
How is the weather at the door?|It is rainy.
Does Ben like fishing in this weather?|No, he does not.
What do they do instead?|They read Ivy's book together.`);
  add(1,10,"A Birthday Visitor","boy","I am seven today.|Hello, I am Ben.|Is Ben my brother?|No, he is my cousin.|He is eight years old.|Happy birthday, Ivy!",`今天是誰的生日？|Ivy.
壽星幾歲？|Seven.
來打招呼的男孩叫什麼名字？|Ben.
Ben 和 Ivy 是什麼親戚？|Her cousin.
來祝賀的人幾歲？|Eight.`);
  add(1,11,"The Wrong Pen","pen","I need my black pen.|Is this your pen, Lumi?|No, that pen is green.|Here is a black pen.|Yes, this is my pen!|I am happy now.",`What does Lumi need?|Her black pen.
What color is the first pen?|It is green.
Is the green pen Lumi's?|No, it is not.
找到的那枝筆是什麼顏色？|It is black.
How is Lumi at the end?|She is happy.`);
  add(1,12,"Whose Hat Is That?","hat","My hat is not here.|Look at the white horse.|Is that my red hat?|No, it is a red shirt.|My hat is on the sheep!|Here it is, Lumi.",`誰在找帽子？|Lumi.
What color is the horse?|It is white.
Is the red thing a hat?|No, it is a shirt.
What is on the sheep?|Lumi's hat.
找到帽子時要把它交給誰？|To Lumi.`);
  add(1,13,"Welcome Home","happy","My little brother is here.|He is five years old today.|This blue hat is for him.|Is it big?|No, it is small.|He is happy with his hat.",`今天誰收到禮物？|My little brother.
How old is the boy?|He is five.
What is his gift?|It is a hat.
What color is the gift?|It is blue.
How is he with his gift?|He is happy.`);
  add(2,10,"One More Doll","doll","We need ten dolls for our class game.|There are nine dolls on the table.|Ludi and I find one under the chair.|Now all ten dolls are on the table.",`What toys are for the game?|Dolls are for the game.
How many dolls are needed?|Ten dolls.
How many are on the table at first?|There are nine dolls.
Where is the missing doll?|It is under the chair.
Are any dolls missing at the end?|No, all ten are there.`);
  add(2,11,"Fruit for Our Class","kiwi|banana","Lumi and I can carry the fruit.|These kiwis are in a small bag.|Those bananas are in a big box.|Together we take both to our classroom.",`What can the two children carry?|They can carry the fruit.
Which fruit is in the small bag?|The kiwis are in the bag.
What is in the big box?|The bananas are in the box.
Do they take only the kiwis?|No, they take both fruits.
Where do they take the fruit?|To their classroom.`);
  add(2,12,"A Book for Dad","book","Dad and I like tigers.|Our tiger book is not on the table.|Lumi and I find it under Dad's chair.|Now Dad and I can read together.",`What animals do Dad and the child like?|They like tigers.
Is the book on the table?|No, it is not.
孩子和誰一起找到書？|Lumi.
Where do they find the book?|It is under Dad's chair.
What can Dad and the child do now?|They can read together.`);
  add(2,13,"Ready to Play","ball","Lumi and I want to play ball.|There are two balls under our teacher's desk.|One is big and one is small.|We take the small ball and play together.",`What do the children want to do?|They want to play ball.
Where are the balls at first?|They are under the teacher's desk.
How many balls are there?|There are two balls.
Are both balls big?|No, one is small.
Which ball do they take?|They take the small ball.`);
  add(3,10,"Lunch for My Sister","milk","Ludi wants to get lunch for his sister.|She likes pizza and wants milk with it.|There is pizza but no milk on the table.|Ludi finds some milk in the kitchen.|He brings it to his sister with her pizza.|They sit down and have lunch together.",`Who is Ludi getting lunch for?|He is getting lunch for his sister.
What food does she like?|She likes pizza.
What is missing from the lunch table?|The milk is missing.
Where does Ludi find the drink?|He finds it in the kitchen.
Does his sister eat alone?|No, she eats with Ludi.`);
  add(3,11,"A Doll for Lisa","doll","Lumi wants a doll for her little sister Lisa.|Lisa likes dolls with short hair and blue eyes.|One doll has blue eyes but long hair.|Another has short hair and brown eyes.|Then Lumi finds short hair and blue eyes together.|That is the doll she gives to Lisa.",`Who is the doll for?|It is for Lisa.
What kind of hair does Lisa like on dolls?|She likes short hair.
Does the first doll have short hair?|No, it has long hair.
What color are the second doll's eyes?|They are brown.
Which doll does Lumi give Lisa?|The one with short hair and blue eyes.`);
  add(3,12,"Too Windy for Badminton","windy","It is Saturday and the children have their rackets.|They want to play badminton at school.|It is too windy to play outside.|Ivy has a kite in her bag.|The children put the rackets down and fly her kite.|They can play badminton another day.",`What day do the children take their rackets to school?|It is Saturday.
What do they want to play?|They want to play badminton.
How is the weather outside?|It is windy.
Who has a kite in her bag?|Ivy does.
What do the children do with the kite?|They fly it together.`);
  add(3,13,"After the Soccer Game","play soccer","On a sunny Sunday, Lumi and Ludi play soccer.|After the game they are thirsty.|Ludi wants milk, but his bag has only bread.|Lumi has two bottles of water in her bag.|She gives one to Ludi and keeps one.|They drink their water and share his bread.",`When do the friends play soccer?|They play on Sunday.
How do they feel after the game?|They are thirsty.
What drink does Ludi want first?|He wants milk.
How many bottles does Lumi have at first?|She has two bottles.
What food do the friends share?|They share Ludi's bread.`);
  window.DAY3_READINGS=bank;
})();
