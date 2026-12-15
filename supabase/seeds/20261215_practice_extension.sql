-- Original Edunime-authored practice extension. Draft-free, small foundational set.
-- Official URLs are curriculum references only; no exam or textbook questions are reproduced.
insert into public.practice_questions
(id,track_type,board_name,exam_name,class_level,subject,topic,academic_year,language,question_type,prompt,options,difficulty,marks,source_url,license_note,verification_status)
values
('12111111-1111-4111-8111-111111111101','board','CBSE',null,'Class 6','Mathematics','LCM','2026-27','en','mcq','What is the least common multiple (LCM) of 6 and 8?','["12","18","24","48"]'::jsonb,'easy',1,'https://ncert.nic.in/textbook.php','Original Edunime-authored question; official source is a curriculum reference only.','published'),
('12111111-1111-4111-8111-111111111102','board','CBSE',null,'Class 7','Mathematics','Decimals','2026-27','en','mcq','What is 3/5 written as a decimal?','["0.3","0.5","0.6","1.5"]'::jsonb,'easy',1,'https://ncert.nic.in/textbook.php','Original Edunime-authored question; official source is a curriculum reference only.','published'),
('12111111-1111-4111-8111-111111111103','board','CBSE',null,'Class 8','Science','Pressure','2026-27','en','mcq','Pressure is defined as:','["Force multiplied by area","Force divided by area","Area divided by force","Mass multiplied by volume"]'::jsonb,'easy',1,'https://ncert.nic.in/textbook.php','Original Edunime-authored question; official source is a curriculum reference only.','published'),
('12111111-1111-4111-8111-111111111104','board','CBSE',null,'Class 9','Mathematics','Linear equations','2026-27','en','mcq','Solve 2x + 3 = 11.','["x = 3","x = 4","x = 5","x = 7"]'::jsonb,'easy',1,'https://ncert.nic.in/textbook.php','Original Edunime-authored question; official source is a curriculum reference only.','published'),
('12111111-1111-4111-8111-111111111105','board','CBSE',null,'Class 9','Science','Acids and bases','2026-27','en','mcq','At room temperature, a neutral aqueous solution has a pH closest to:','["1","5","7","14"]'::jsonb,'easy',1,'https://ncert.nic.in/textbook.php','Original Edunime-authored question; official source is a curriculum reference only.','published'),
('12111111-1111-4111-8111-111111111106','board','CBSE',null,'Class 10','Science','Ohm law','2026-27','en','mcq','A 5 ohm resistor carries a current of 2 amperes. What is the potential difference across it?','["2.5 V","7 V","10 V","25 V"]'::jsonb,'medium',1,'https://ncert.nic.in/textbook.php','Original Edunime-authored question; official source is a curriculum reference only.','published'),
('12111111-1111-4111-8111-111111111107','board','CBSE',null,'Class 10','Mathematics','Quadratic equations','2026-27','en','mcq','What are the roots of x² − 7x + 12 = 0?','["2 and 6","3 and 4","−3 and −4","1 and 12"]'::jsonb,'medium',1,'https://ncert.nic.in/textbook.php','Original Edunime-authored question; official source is a curriculum reference only.','published'),
('12111111-1111-4111-8111-111111111108','board','CBSE',null,'Class 11','Physics','Work and energy','2026-27','en','mcq','A constant force of 10 N moves an object 3 m in the direction of the force. How much work is done?','["3 J","10 J","13 J","30 J"]'::jsonb,'easy',1,'https://ncert.nic.in/textbook.php','Original Edunime-authored question; official source is a curriculum reference only.','published'),
('12111111-1111-4111-8111-111111111109','board','CBSE',null,'Class 11','Mathematics','Arithmetic progressions','2026-27','en','mcq','An arithmetic progression begins 3, 7, 11, ... What is its 10th term?','["35","37","39","43"]'::jsonb,'medium',1,'https://ncert.nic.in/textbook.php','Original Edunime-authored question; official source is a curriculum reference only.','published'),
('12111111-1111-4111-8111-111111111110','board','CBSE',null,'Class 12','Chemistry','Solutions','2026-27','en','mcq','A solution contains 1 mole of solute in 2 litres of solution. What is its molarity?','["0.25 mol L⁻¹","0.5 mol L⁻¹","1 mol L⁻¹","2 mol L⁻¹"]'::jsonb,'medium',1,'https://ncert.nic.in/textbook.php','Original Edunime-authored question; official source is a curriculum reference only.','published'),
('12111111-1111-4111-8111-111111111111','board','CBSE',null,'Class 12','Mathematics','Differentiation','2026-27','en','mcq','If f(x) = sin x, what is f′(0)?','["0","1","−1","Undefined"]'::jsonb,'medium',1,'https://ncert.nic.in/textbook.php','Original Edunime-authored question; official source is a curriculum reference only.','published'),
('12111111-1111-4111-8111-111111111112','competitive_exam',null,'JEE Main',null,'Mathematics','Quadratic equations','2026-27','en','mcq','For the equation x² − 4x + 4 = 0, the nature of the roots is:','["Two distinct real roots","Two equal real roots","No real roots","One positive and one negative root"]'::jsonb,'medium',1,'https://www.nta.gov.in/exams/','Original Edunime-authored practice question; not copied from an exam paper.','published')
on conflict(id) do nothing;

insert into public.practice_answer_keys(question_id,answer,explanation)
values
('12111111-1111-4111-8111-111111111101','"24"'::jsonb,'Multiples of 6 include 6, 12, 18, 24; multiples of 8 include 8, 16, 24. The least common positive multiple is 24.'),
('12111111-1111-4111-8111-111111111102','"0.6"'::jsonb,'Divide 3 by 5: 3 ÷ 5 = 0.6.'),
('12111111-1111-4111-8111-111111111103','"Force divided by area"'::jsonb,'Pressure is the normal force acting per unit area: P = F/A.'),
('12111111-1111-4111-8111-111111111104','"x = 4"'::jsonb,'Subtract 3 from both sides to get 2x = 8, then divide by 2.'),
('12111111-1111-4111-8111-111111111105','"7"'::jsonb,'At room temperature, a neutral aqueous solution has pH 7.'),
('12111111-1111-4111-8111-111111111106','"10 V"'::jsonb,'Ohm’s law gives V = IR = 2 A × 5 Ω = 10 V.'),
('12111111-1111-4111-8111-111111111107','"3 and 4"'::jsonb,'Factor the expression as (x − 3)(x − 4) = 0, giving roots 3 and 4.'),
('12111111-1111-4111-8111-111111111108','"30 J"'::jsonb,'Work = force × displacement in the direction of the force = 10 N × 3 m = 30 J.'),
('12111111-1111-4111-8111-111111111109','"39"'::jsonb,'The first term is 3 and common difference is 4. The 10th term is 3 + 9 × 4 = 39.'),
('12111111-1111-4111-8111-111111111110','"0.5 mol L⁻¹"'::jsonb,'Molarity = moles of solute / litres of solution = 1/2 = 0.5 mol L⁻¹.'),
('12111111-1111-4111-8111-111111111111','"1"'::jsonb,'The derivative of sin x is cos x. Since cos 0 = 1, f′(0) = 1.'),
('12111111-1111-4111-8111-111111111112','"Two equal real roots"'::jsonb,'The discriminant is b² − 4ac = (−4)² − 4(1)(4) = 0, so the equation has two equal real roots.')
on conflict(question_id) do nothing;
