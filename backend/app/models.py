from sqlalchemy import Column, Integer, String, Text, ForeignKey, Date, Time, DateTime, Float, Table
from sqlalchemy.orm import relationship, declarative_base
import datetime

Base = declarative_base()

# Many-to-Many association for Attendees (HCPs and Representatives in meetings)
interaction_attendees = Table(
    'interaction_attendees',
    Base.metadata,
    Column('interaction_id', String(50), ForeignKey('interactions.id', ondelete='CASCADE'), primary_key=True),
    Column('hcp_id', String(50), ForeignKey('hcps.id', ondelete='CASCADE'), primary_key=True)
)

class User(Base):
  __tablename__ = 'users'
  
  id = Column(String(50), primary_key=True)
  name = Column(String(100), nullable=False)
  email = Column(String(100), unique=True, nullable=False)
  role = Column(String(50), default='Medical Representative') # Rep, District Manager, Admin
  created_at = Column(DateTime, default=datetime.datetime.utcnow)

class HCP(Base):
  __tablename__ = 'hcps'
  
  id = Column(String(50), primary_key=True)
  name = Column(String(100), nullable=False)
  title = Column(String(100)) # e.g. Chief of Cardiology
  specialty = Column(String(100), nullable=False) # e.g. Oncology, Cardiology
  hospital = Column(String(150), nullable=False)
  email = Column(String(100))
  phone = Column(String(50))
  segment = Column(String(10), default='B') # A, B, C prescriber tier
  created_at = Column(DateTime, default=datetime.datetime.utcnow)

  interactions = relationship('Interaction', back_populates='hcp', foreign_keys='Interaction.hcp_id')

class Product(Base):
  __tablename__ = 'products'
  
  id = Column(String(50), primary_key=True)
  name = Column(String(100), nullable=False)
  therapeutic_area = Column(String(100)) # Cardiovascular, Oncology, etc.
  description = Column(Text)

class Interaction(Base):
  __tablename__ = 'interactions'
  
  id = Column(String(50), primary_key=True)
  hcp_id = Column(String(50), ForeignKey('hcps.id'), nullable=False)
  user_id = Column(String(50), ForeignKey('users.id')) # Rep who logged it
  type = Column(String(50), nullable=False) # Face-to-Face, Video, Email, Phone
  date = Column(Date, nullable=False)
  time = Column(Time, nullable=False)
  duration = Column(Integer, default=20) # in minutes
  summary = Column(Text, nullable=False)
  sentiment = Column(String(20), default='neutral') # very-positive, positive, neutral, negative
  outcomes = Column(Text)
  followup_actions = Column(Text)
  
  hcp = relationship('HCP', back_populates='interactions', foreign_keys=[hcp_id])
  materials = relationship('MaterialShared', back_populates='interaction')
  samples = relationship('SampleDistributed', back_populates='interaction')
  followups = relationship('Followup', back_populates='interaction')

class MaterialShared(Base):
  __tablename__ = 'materials_shared'
  
  id = Column(Integer, primary_key=True, autoincrement=True)
  interaction_id = Column(String(50), ForeignKey('interactions.id', ondelete='CASCADE'), nullable=False)
  material_name = Column(String(200), nullable=False) # e.g. Clinical Study Fourier Paper, Brochure
  
  interaction = relationship('Interaction', back_populates='materials')

class SampleDistributed(Base):
  __tablename__ = 'samples_distributed'
  
  id = Column(Integer, primary_key=True, autoincrement=True)
  interaction_id = Column(String(50), ForeignKey('interactions.id', ondelete='CASCADE'), nullable=False)
  product_id = Column(String(50), ForeignKey('products.id'))
  product_name = Column(String(150), nullable=False) # fallback if product relation is simple
  quantity = Column(Integer, nullable=False, default=1)
  
  interaction = relationship('Interaction', back_populates='samples')

class Followup(Base):
  __tablename__ = 'followups'
  
  id = Column(String(50), primary_key=True)
  interaction_id = Column(String(50), ForeignKey('interactions.id', ondelete='CASCADE'), nullable=False)
  description = Column(Text, nullable=False)
  due_date = Column(Date)
  status = Column(String(50), default='Pending') # Pending, Completed, Cancelled
  created_at = Column(DateTime, default=datetime.datetime.utcnow)

  interaction = relationship('Interaction', back_populates='followups')

class InteractionHistory(Base):
  __tablename__ = 'interaction_history'
  
  id = Column(Integer, primary_key=True, autoincrement=True)
  hcp_id = Column(String(50), ForeignKey('hcps.id', ondelete='CASCADE'), nullable=False)
  action_type = Column(String(100)) # e.g. "Logged Face-to-Face Meeting", "Sent follow-up email"
  logged_at = Column(DateTime, default=datetime.datetime.utcnow)
  details = Column(Text)
