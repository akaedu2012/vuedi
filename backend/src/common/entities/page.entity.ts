import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
} from 'typeorm';
import { Project } from './project.entity';

@Entity()
export class Page {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @ManyToOne(() => Project, (project) => project.pages, { onDelete: 'CASCADE' })
  project: Project;

  @Column()
  projectId: string;

  @Column({ type: 'simple-json', default: '{}' })
  schema: Record<string, any>;

  @Column({ default: 'draft' })
  status: 'draft' | 'published';

  @Column({ type: 'datetime', nullable: true })
  publishedAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
