-- ==============================================================================
-- BATCH 1: 10 Movies
-- ==============================================================================
INSERT INTO movies (title, description, duration, genre, release_date, rating, poster_url, active) 
VALUES
-- NOW SHOWING
('Deadpool & Wolverine', 'Wolverine is recovering from his injuries when he crosses paths with the loudmouth, Deadpool. They team up to defeat a common enemy.', 7680000000000, 'Action, Comedy, Sci-Fi', '2024-07-26', 'R', 'https://image.tmdb.org/t/p/w500/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg', true),

('Dune: Part Two', 'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.', 9960000000000, 'Sci-Fi, Adventure, Drama', '2024-03-01', 'PG-13', 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg', true),

('The Substance', 'A fading celebrity decides to use a black market drug, a cell-replicating substance that temporarily creates a younger, better version of herself.', 8460000000000, 'Horror, Sci-Fi, Drama', '2024-09-20', 'R', 'https://image.tmdb.org/t/p/w500/lqoMzCcZYEFK729d6qzt349fB4o.jpg', true),

('Inside Out 2', 'Teenager Riley''s mind headquarters is undergoing a sudden demolition to make room for something entirely unexpected: new Emotions!', 5760000000000, 'Animation, Family, Comedy', '2024-06-14', 'PG', 'https://image.tmdb.org/t/p/w500/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg', true),

('Oppenheimer', 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.', 10800000000000, 'Drama, History', '2023-07-21', 'R', 'https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg', true),

('Godzilla x Kong: The New Empire', 'Two ancient titans, Godzilla and Kong, clash in an epic battle as humans unravel their intertwined origins and connection to Skull Island.', 6900000000000, 'Sci-Fi, Action', '2024-03-29', 'PG-13', 'https://image.tmdb.org/t/p/w500/z1p34vh7dEOnLDmyCrlUVLuoDzd.jpg', true),

('Anyone But You', 'After an amazing first date, Bea and Ben''s fiery attraction turns ice cold - until they find themselves unexpectedly thrust together at a destination wedding.', 6180000000000, 'Romance, Comedy', '2023-12-22', 'R', 'https://image.tmdb.org/t/p/w500/yRt7MGBj0h37k5Y0t6g3mFhO6gO.jpg', true),

-- COMING SOON
('Avengers: Doomsday', 'The Avengers assemble once more to face a new, terrifying threat: Doctor Doom.', 9600000000000, 'Action, Sci-Fi', '2026-05-01', 'PG-13', 'https://image.tmdb.org/t/p/w500/3DSrNTHvf7Kiaz6yCqx1665pm9T.jpg', true),

('Superman: Legacy', 'Follow the Man of Steel as he reconciles his heritage with his human upbringing.', 8100000000000, 'Action, Sci-Fi, Adventure', '2025-07-11', 'PG-13', 'https://image.tmdb.org/t/p/w500/8dAm1rnW47vWe26z9ev8qYPyb7r.jpg', true),

('Sinners', 'Trying to leave their troubled lives behind, twin brothers return to their hometown to start again, only to discover an even greater evil is waiting to welcome them back.', 8220000000000, 'Horror, Thriller', '2025-03-07', 'R', 'https://image.tmdb.org/t/p/w500/xEDmOhNGCKlWlS3mCiqLCVzBXVA.jpg', true);


-- ==============================================================================
-- BATCH 2: 30 More Movies
-- ==============================================================================
INSERT INTO movies (title, description, duration, genre, release_date, rating, poster_url, active) 
VALUES
-- NOW SHOWING
('Spider-Man: Across the Spider-Verse', 'Miles Morales catapults across the multiverse, where he encounters a team of Spider-People charged with protecting its very existence.', 8400000000000, 'Animation, Action, Adventure', '2023-06-02', 'PG', 'https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg', true),

('The Batman', 'When a sadistic serial killer begins murdering key political figures in Gotham, Batman is forced to investigate the city''s hidden corruption.', 10560000000000, 'Action, Crime, Drama', '2022-03-04', 'PG-13', 'https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r9T25onhq.jpg', true),

('A Quiet Place: Day One', 'Experience the day the world went quiet. A woman fights to survive an alien invasion in New York City.', 5940000000000, 'Horror, Sci-Fi, Thriller', '2024-06-28', 'PG-13', 'https://image.tmdb.org/t/p/w500/zhdy3PcNVE15wj1wrxn45ARZBnx.jpg', true),

('Poor Things', 'The incredible tale about the fantastical evolution of Bella Baxter, a young woman brought back to life by a brilliant scientist.', 8460000000000, 'Sci-Fi, Romance, Comedy', '2023-12-08', 'R', 'https://image.tmdb.org/t/p/w500/kCGlIMHnOm8JPXq3rXM6c5wMxcT.jpg', true),

('Mission: Impossible - Dead Reckoning', 'Ethan Hunt and his IMF team must track down a terrifying new weapon that threatens all of humanity before it falls into the wrong hands.', 9780000000000, 'Action, Thriller, Adventure', '2023-07-12', 'PG-13', 'https://image.tmdb.org/t/p/w500/NNxYkU70HPurnNCSiCjYAmacwm.jpg', true),

('Wonka', 'With dreams of opening a shop in a city renowned for its chocolate, a young and poor Willy Wonka discovers that the industry is run by a cartel of greedy chocolatiers.', 6960000000000, 'Family, Comedy, Fantasy', '2023-12-15', 'PG', 'https://image.tmdb.org/t/p/w500/qhb1qOilapbapxWQn9jtRCMwXJF.jpg', true),

('The Fall Guy', 'A battered and past-his-prime stuntman finds himself back on set, working with the star for whom he doubled long ago and who replaced him.', 7560000000000, 'Action, Comedy, Drama', '2024-05-03', 'PG-13', 'https://image.tmdb.org/t/p/w500/tSz1qsmSJon0rqjHBxXZmrotuse.jpg', true),

-- COMING SOON
('Gladiator II', 'Years after witnessing the death of the revered hero Maximus, Lucius is forced to enter the Colosseum after his home is conquered.', 8880000000000, 'Action, Drama, History', '2026-11-22', 'R', 'https://image.tmdb.org/t/p/w500/2cxhvwyEwRlysAmRH4iodk9n2rR.jpg', true),

('Joker: Folie à Deux', 'Failed comedian Arthur Fleck meets the love of his life, Harley Quinn, while incarcerated at Arkham State Hospital.', 8280000000000, 'Drama, Crime, Thriller', '2026-10-04', 'R', 'https://image.tmdb.org/t/p/w500/idc5xkQVomXd9KZGo8q9Rd0fpt8.jpg', true),

('Beetlejuice Beetlejuice', 'After an unexpected family tragedy, three generations of the Deetz family return home to Winter River. Still haunted by Beetlejuice, Lydia''s life is turned upside down.', 6300000000000, 'Comedy, Fantasy, Horror', '2026-09-06', 'PG-13', 'https://image.tmdb.org/t/p/w500/kKgQzkUCnQmeTPkyIwHly2t6ZFI.jpg', true),

('Alien: Romulus', 'While scavenging the deep ends of a derelict space station, a group of young space colonizers come face to face with the most terrifying life form in the universe.', 7140000000000, 'Horror, Sci-Fi', '2026-08-16', 'R', 'https://image.tmdb.org/t/p/w500/b33nnKl1GSFbao4l3fZDDqsMx0F.jpg', true),

('Moana 2', 'After receiving an unexpected call from her wayfinding ancestors, Moana must journey to the far seas of Oceania and into dangerous, long-lost waters.', 6000000000000, 'Animation, Adventure, Family', '2026-11-27', 'PG', 'https://image.tmdb.org/t/p/w500/yh64qw9mgXBvlaWjGt69m9tS9rW.jpg', true),

('Wicked', 'The story of how a green-skinned woman framed by the Wizard of Oz becomes the Wicked Witch of the West, and her unlikely friendship with Glinda.', 9600000000000, 'Fantasy, Romance, Musical', '2026-11-27', 'PG', 'https://image.tmdb.org/t/p/w500/c5Tqxeo1UpBvnAc3csUm7xjB5EX.jpg', true),

('Venom: The Last Dance', 'Eddie and Venom are on the run. Hunted by both of their worlds and with the net closing in, the duo are forced into a devastating decision.', 6540000000000, 'Action, Sci-Fi, Adventure', '2026-10-25', 'PG-13', 'https://image.tmdb.org/t/p/w500/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg', true),

('Nosferatu', 'A gothic tale of obsession between a haunted young woman and the terrifying vampire infatuated with her, causing untold horror in its wake.', 7920000000000, 'Horror, Drama, Fantasy', '2026-12-25', 'R', 'https://image.tmdb.org/t/p/w500/5qGIxdEO841C0tdY8vOdLoRVrr0.jpg', true),

('Thunderbolts', 'A group of antiheroes are caught in a deadly trap, forcing them to embark on a dangerous mission that will force them to confront the darker sides of their nature.', 7500000000000, 'Action, Sci-Fi, Adventure', '2026-05-02', 'PG-13', 'https://image.tmdb.org/t/p/w500/rXhgHQmtjTIQOEDU8E2TbUFMjWM.jpg', true),

('The Fantastic Four', 'Set in a 1960s-inspired retro-futuristic world, Marvel''s first family must protect Earth from a world-devouring cosmic entity.', 8100000000000, 'Action, Sci-Fi, Adventure', '2026-07-25', 'PG-13', 'https://image.tmdb.org/t/p/w500/bZOmSyxj6xJDd00eBRMasKY952M.jpg', true),

('Blade', 'A half-vampire, half-mortal man becomes a protector of the mortal race, while slaying evil vampires.', 7200000000000, 'Action, Horror, Fantasy', '2026-11-07', 'R', 'https://image.tmdb.org/t/p/w500/mQp9gzbIw4SvIZOfLK8rHfVPTIg.jpg', true),

('Avatar 3', 'The third installment of James Cameron''s epic science fiction film series set on the alien moon Pandora.', 11520000000000, 'Sci-Fi, Adventure, Action', '2026-12-19', 'PG-13', 'https://image.tmdb.org/t/p/w500/bRBeSHfGHwkEpImlhxPmOcUsaeg.jpg', true),

('Inside Out 3', 'Riley''s mind faces a new set of challenges as she enters young adulthood, introducing a whole new cast of complex emotions.', 5520000000000, 'Animation, Family, Comedy', '2026-06-19', 'PG', 'https://image.tmdb.org/t/p/w500/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg', true),

('Toy Story 5', 'Woody, Buzz, and the rest of the gang face their biggest challenge yet: playtime is changing, and they must adapt to survive.', 5760000000000, 'Animation, Family, Comedy', '2026-06-19', 'G', 'https://image.tmdb.org/t/p/w500/exQZhSIBY79HEetphEZOC9VGuhm.jpg', true),

('The Matrix Resurrections', 'Return to a world of two realities: one, everyday life; the other, what lies behind it. To find out if his reality is a construct, Mr. Anderson will have to choose to follow the white rabbit once more.', 8880000000000, 'Sci-Fi, Action', '2026-12-22', 'R', 'https://image.tmdb.org/t/p/w500/hr11wG8wwVZCJtRZvkaveyFUxiM.jpg', true),

('John Wick: Chapter 5', 'John Wick uncovers a path to defeating The High Table. But before he can earn his freedom, Wick must face off against a new enemy with powerful alliances across the globe.', 7200000000000, 'Action, Thriller, Crime', '2026-05-22', 'R', 'https://image.tmdb.org/t/p/w500/b8c61WQx9RVF9hDk8Pq63kinbHu.jpg', true),

('Spider-Man 4', 'The next chapter in the Marvel Cinematic Universe''s Spider-Man saga.', 8400000000000, 'Action, Adventure, Sci-Fi', '2026-07-24', 'PG-13', 'https://image.tmdb.org/t/p/w500/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg', true),

('Avengers: Secret Wars', 'The culmination of the Multiverse Saga, where heroes from across realities must unite to face an incursion of epic proportions.', 10800000000000, 'Action, Sci-Fi, Adventure', '2026-05-07', 'PG-13', 'https://image.tmdb.org/t/p/w500/AtsgWhDnHTq68L0lLsUrCnM7TjG.jpg', true),

('Star Wars: New Jedi Order', 'Rey Skywalker builds a new Jedi Order, facing threats from the remnants of the First Order and the dark side.', 9000000000000, 'Sci-Fi, Action, Adventure', '2026-12-18', 'PG-13', 'https://image.tmdb.org/t/p/w500/xYGkdhOEVoFrLNUotuTXemtQAWd.jpg', true),

('Dune: Messiah', 'Paul Atreides''s journey continues as he navigates the complex political landscape of the universe and the consequences of his ascension.', 9900000000000, 'Sci-Fi, Drama, Adventure', '2026-12-18', 'PG-13', 'https://image.tmdb.org/t/p/w500/2sxSn0jjjQoIIZfZjC6j5GZkMVR.jpg', true),

('The Conjuring: Last Rites', 'The final chapter of the terrifying true story of Ed and Lorraine Warren.', 6600000000000, 'Horror, Thriller, Mystery', '2026-09-05', 'R', 'https://image.tmdb.org/t/p/w500/10ukFqbx3Mr7uxdcPvVLm5Boj8S.jpg', true),

('Scream 7', 'A new Ghostface killer emerges to terrorize the town of Woodsboro once again.', 6840000000000, 'Horror, Mystery, Thriller', '2026-02-27', 'R', 'https://image.tmdb.org/t/p/w500/fWVSwgjpT2D78VUh6X8UBd2rorW.jpg', true),

('Fast X: Part 2', 'The final chapter of the Fast Saga. Dom Toretto and his family face their most dangerous adversary yet.', 8400000000000, 'Action, Crime, Thriller', '2026-04-04', 'PG-13', 'https://image.tmdb.org/t/p/w500/qmDpIHrmpJINaRKAfWQfftjCdyi.jpg', true);